from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from typing import List
from datetime import datetime
from pydantic import BaseModel
from sqlalchemy.orm import Session

from database import get_db, create_tables, LocationDB


class LocationCreate(BaseModel):
    name: str
    latitude: float
    longitude: float
    date: str
    description: str
    photo: str | None = None


class Location(BaseModel):
    id: int
    name: str
    latitude: float
    longitude: float
    date: str
    description: str
    photo: str | None = None
    createdAt: str

    class Config:
        from_attributes = True


app = FastAPI(title="Travel Map API")

# CORS for Vite dev server
origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "http://localhost:3001",
    "http://127.0.0.1:3001",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
async def startup_event():
    create_tables()


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.get("/locations", response_model=List[Location])
def list_locations(db: Session = Depends(get_db)) -> List[Location]:
    # Sort by date desc as frontend expects newer first
    locations = db.query(LocationDB).order_by(LocationDB.date.desc()).all()
    return [
        Location(
            id=loc.id,
            name=loc.name,
            latitude=loc.latitude,
            longitude=loc.longitude,
            date=loc.date,
            description=loc.description,
            photo=loc.photo,
            createdAt=loc.created_at.isoformat(),
        )
        for loc in locations
    ]


@app.post("/locations", response_model=Location, status_code=201)
def create_location(payload: LocationCreate, db: Session = Depends(get_db)) -> Location:
    db_location = LocationDB(
        name=payload.name,
        latitude=payload.latitude,
        longitude=payload.longitude,
        date=payload.date,
        description=payload.description,
        photo=payload.photo,
    )
    db.add(db_location)
    db.commit()
    db.refresh(db_location)
    
    return Location(
        id=db_location.id,
        name=db_location.name,
        latitude=db_location.latitude,
        longitude=db_location.longitude,
        date=db_location.date,
        description=db_location.description,
        photo=db_location.photo,
        createdAt=db_location.created_at.isoformat(),
    )


@app.delete("/locations/{location_id}", status_code=204)
def delete_location(location_id: int, db: Session = Depends(get_db)) -> None:
    location = db.query(LocationDB).filter(LocationDB.id == location_id).first()
    if not location:
        raise HTTPException(status_code=404, detail="Location not found")
    db.delete(location)
    db.commit()
    return None


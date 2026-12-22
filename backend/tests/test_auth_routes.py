import os

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

os.environ.setdefault("DATABASE_URL", "sqlite:///:memory:")
os.environ.setdefault("JWT_SECRET_KEY", "test-secret-key-for-pytest-only")

from auth.routes import router as auth_router
from database import Base, get_db
from flashcard_routes import router as flashcard_router


@pytest.fixture()
def client():
    engine = create_engine(
        "sqlite:///:memory:",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    TestingSessionLocal = sessionmaker(
        autocommit=False,
        autoflush=False,
        bind=engine,
    )
    Base.metadata.create_all(bind=engine)

    app = FastAPI()
    app.include_router(auth_router)
    app.include_router(flashcard_router)

    def override_get_db():
        db = TestingSessionLocal()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db

    with TestClient(app) as test_client:
        yield test_client

    Base.metadata.drop_all(bind=engine)
    engine.dispose()


def _register_and_login(client: TestClient, username="alice", email="alice@example.com", password="Password123!"):
    register_res = client.post(
        "/api/auth/register",
        json={"username": username, "email": email, "password": password},
    )
    assert register_res.status_code == 201

    login_res = client.post(
        "/api/auth/login",
        data={"username": username, "password": password},
    )
    assert login_res.status_code == 200
    token = login_res.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


def test_register_and_duplicate_checks(client):
    payload = {
        "username": "student1",
        "email": "student1@example.com",
        "password": "Password123!",
    }
    first = client.post("/api/auth/register", json=payload)
    assert first.status_code == 201
    assert first.json()["username"] == "student1"

    dup_user = client.post(
        "/api/auth/register",
        json={**payload, "email": "other@example.com"},
    )
    assert dup_user.status_code == 409

    dup_email = client.post(
        "/api/auth/register",
        json={**payload, "username": "student2"},
    )
    assert dup_email.status_code == 409


def test_login_and_me_endpoint(client):
    headers = _register_and_login(client)

    me_res = client.get("/api/auth/me", headers=headers)
    assert me_res.status_code == 200
    assert me_res.json()["username"] == "alice"

    bad_login = client.post(
        "/api/auth/login",
        data={"username": "alice", "password": "WrongPassword!"},
    )
    assert bad_login.status_code == 401

    unauth_me = client.get("/api/auth/me")
    assert unauth_me.status_code == 401


def test_save_reviewed_flashcards(client):
    headers = _register_and_login(client)

    unauth = client.post(
        "/api/flashcards/save-reviewed",
        json={
            "flashcards": [
                {"question": "Q1?", "answer": "A1", "category": "concept"}
            ]
        },
    )
    assert unauth.status_code == 401

    save_res = client.post(
        "/api/flashcards/save-reviewed",
        headers=headers,
        json={
            "flashcards": [
                {
                    "question": "What is HTTP?",
                    "answer": "Hypertext Transfer Protocol.",
                    "category": "definition",
                },
                {
                    "question": "What is F = ma?",
                    "answer": "Newton's second law.",
                    "category": "formula",
                },
            ]
        },
    )
    assert save_res.status_code == 200
    body = save_res.json()
    assert body["count"] == 2
    assert len(body["flashcards"]) == 2

    list_res = client.get("/api/flashcards/", headers=headers)
    assert list_res.status_code == 200
    assert len(list_res.json()) == 2

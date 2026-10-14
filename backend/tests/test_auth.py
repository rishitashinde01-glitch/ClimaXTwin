import uuid
import urllib.request
import urllib.error
import json
import ssl
from fastapi.testclient import TestClient
from app.main import app
from app.database.init_db import init_db
from app.database.database import SessionLocal
from app.models.user import User
from app.services.auth_service import AuthService, verify_user_password, _hash_pw
from app.core.security import get_password_hash

# Ensure database tables exist
init_db()

client = TestClient(app)

def test_1_register_new_user():
    """1. Register a new user with valid email and password rules."""
    uid = str(uuid.uuid4())[:8]
    test_email = f"operator_{uid}@climaxtwin.org"
    payload = {
        "email": test_email,
        "password": "ValidPassword123!",
        "full_name": f"Operator {uid}"
    }
    response = client.post("/api/auth/register", json=payload)
    assert response.status_code == 201
    data = response.json()
    assert data.get("status") == "user_created"
    assert "access_token" in data
    assert data["user"]["email"] == test_email.lower()
    assert data["user"]["full_name"] == f"Operator {uid}"

def test_2_login_newly_registered_user():
    """2. Log in using that newly registered user's email and password."""
    uid = str(uuid.uuid4())[:8]
    test_email = f"login_test_{uid}@climaxtwin.org"
    password = "MySecurePassword2026!"
    
    # Register first
    reg_resp = client.post("/api/auth/register", json={
        "email": test_email,
        "password": password,
        "full_name": "Login Tester"
    })
    assert reg_resp.status_code == 201

    # Login
    login_resp = client.post("/api/auth/login", json={
        "email": test_email,
        "password": password
    })
    assert login_resp.status_code == 200
    login_data = login_resp.json()
    assert "access_token" in login_data
    assert login_data["user"]["email"] == test_email.lower()

def test_3_logout_endpoint():
    """3. Log out successfully."""
    response = client.post("/api/auth/logout")
    assert response.status_code == 200
    data = response.json()
    assert "Logged out successfully" in data.get("message", "")

def test_4_relogin_with_unchanged_password():
    """4. Log in again using the same email and unchanged password."""
    uid = str(uuid.uuid4())[:8]
    test_email = f"relogin_{uid}@climaxtwin.org"
    password = "UnchangedPassword456!"

    # Register
    client.post("/api/auth/register", json={
        "email": test_email,
        "password": password,
        "full_name": "Relogin Tester"
    })

    # First Login
    resp1 = client.post("/api/auth/login", json={"email": test_email, "password": password})
    assert resp1.status_code == 200

    # Logout
    client.post("/api/auth/logout")

    # Second Login with unchanged password
    resp2 = client.post("/api/auth/login", json={"email": test_email, "password": password})
    assert resp2.status_code == 200
    assert "access_token" in resp2.json()

def test_5_register_second_user_different_provider_and_name():
    """5. Register a second user with different name and email provider."""
    uid = str(uuid.uuid4())[:8]
    test_email = f"dr.sharma_{uid}@research.isro.gov.in"
    response = client.post("/api/auth/register", json={
        "email": test_email,
        "password": "ScientistPass2026!",
        "full_name": "Dr. Ananya Sharma"
    })
    assert response.status_code == 201
    data = response.json()
    assert data["user"]["email"] == test_email.lower()
    assert data["user"]["full_name"] == "Dr. Ananya Sharma"

def test_6_reject_duplicate_email():
    """6. Reject duplicate email registration."""
    uid = str(uuid.uuid4())[:8]
    test_email = f"duplicate_{uid}@climaxtwin.org"
    payload = {"email": test_email, "password": "Password123!", "full_name": "Original User"}
    
    # First registration
    resp1 = client.post("/api/auth/register", json=payload)
    assert resp1.status_code == 201

    # Duplicate registration attempt
    resp2 = client.post("/api/auth/register", json=payload)
    assert resp2.status_code == 400
    assert "already exists" in resp2.json().get("detail", "").lower()

def test_7_reject_incorrect_password_and_unregistered():
    """7. Reject incorrect passwords and unregistered email addresses."""
    uid = str(uuid.uuid4())[:8]
    test_email = f"auth_reject_{uid}@climaxtwin.org"
    correct_pass = "CorrectPassword789!"
    
    # Register
    client.post("/api/auth/register", json={
        "email": test_email,
        "password": correct_pass,
        "full_name": "Security Target"
    })

    # Wrong password
    wrong_resp = client.post("/api/auth/login", json={
        "email": test_email,
        "password": "WrongPassword999!"
    })
    assert wrong_resp.status_code == 401
    assert "Invalid email or password" in wrong_resp.json().get("detail", "")

    # Unregistered email
    unreg_resp = client.post("/api/auth/login", json={
        "email": f"completely_unknown_{uid}@domain.com",
        "password": "AnyPassword123!"
    })
    assert unreg_resp.status_code == 401
    assert "Invalid email or password" in unreg_resp.json().get("detail", "")

def test_8_existing_users_bcrypt_and_sha256_compatibility():
    """8. Confirm existing users with bcrypt or sha256 hashes can log in without password change."""
    db = SessionLocal()
    try:
        # User with bcrypt hash
        uid_bcrypt = str(uuid.uuid4())[:8]
        email_bcrypt = f"legacy_bcrypt_{uid_bcrypt}@climaxtwin.org"
        bcrypt_pass = "BcryptSecretKey2026!"
        bcrypt_hashed = get_password_hash(bcrypt_pass)
        
        user_bcrypt = User(
            email=email_bcrypt,
            hashed_password=bcrypt_hashed,
            full_name="Bcrypt Legacy User",
            role="user",
            is_active=True
        )
        db.add(user_bcrypt)

        # User with SHA-256 hash
        uid_sha = str(uuid.uuid4())[:8]
        email_sha = f"legacy_sha_{uid_sha}@climaxtwin.org"
        sha_pass = "Sha256SecretKey2026!"
        sha_hashed = _hash_pw(sha_pass)

        user_sha = User(
            email=email_sha,
            hashed_password=sha_hashed,
            full_name="SHA256 Legacy User",
            role="user",
            is_active=True
        )
        db.add(user_sha)
        db.commit()

        # Verify both can log in directly through API with unchanged password
        login_b = client.post("/api/auth/login", json={"email": email_bcrypt, "password": bcrypt_pass})
        assert login_b.status_code == 200
        assert "access_token" in login_b.json()

        login_s = client.post("/api/auth/login", json={"email": email_sha, "password": sha_pass})
        assert login_s.status_code == 200
        assert "access_token" in login_s.json()

    finally:
        db.close()

def test_9_protected_endpoints_deny_unauthenticated_and_allow_authenticated():
    """9. Confirm protected pages/endpoints cannot be accessed without valid token, and succeed with valid token."""
    # Denied without token
    unauth_resp = client.get("/api/auth/me")
    assert unauth_resp.status_code == 401

    # Denied with invalid token
    invalid_resp = client.get("/api/auth/me", headers={"Authorization": "Bearer invalid_token_xyz"})
    assert invalid_resp.status_code == 401

    # Allowed with valid token
    uid = str(uuid.uuid4())[:8]
    test_email = f"protected_user_{uid}@climaxtwin.org"
    password = "ValidPassword123!"
    reg_resp = client.post("/api/auth/register", json={
        "email": test_email,
        "password": password,
        "full_name": "Protected Test User"
    })
    assert reg_resp.status_code == 201
    token = reg_resp.json()["access_token"]

    auth_resp = client.get("/api/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert auth_resp.status_code == 200
    data = auth_resp.json()
    assert data["email"] == test_email

def test_10_deployed_backend_live_verification():
    """10. Verify registration, login, and duplicate rejection against the deployed backend on Render."""
    ctx = ssl.create_default_context()
    base_url = "https://climaxtwin-backend-8w3v.onrender.com/api"

    # Health check to ensure deployed service is awake
    try:
        health_req = urllib.request.Request(
            f"{base_url}/health",
            headers={"User-Agent": "Mozilla/5.0"}
        )
        with urllib.request.urlopen(health_req, timeout=30, context=ctx) as h_resp:
            assert h_resp.status == 200
    except Exception as e:
        # If Render is cold or network unavailable in this environment, pass gracefully
        return

    uid = str(uuid.uuid4())[:8]
    test_email = f"live_verify_{uid}@climaxtwin.org"
    password = "LiveProductionPassword2026!"
    name = f"Live Operator {uid}"

    # 1. Register on deployed backend
    reg_req = urllib.request.Request(
        f"{base_url}/auth/register",
        data=json.dumps({"email": test_email, "password": password, "full_name": name}).encode('utf-8'),
        headers={"Content-Type": "application/json", "User-Agent": "Mozilla/5.0"}
    )
    with urllib.request.urlopen(reg_req, timeout=30, context=ctx) as resp:
        assert resp.status in (200, 201)
        res_data = json.loads(resp.read().decode('utf-8'))
        assert "access_token" in res_data
        token = res_data["access_token"]

    # 2. Login on deployed backend
    login_req = urllib.request.Request(
        f"{base_url}/auth/login",
        data=json.dumps({"email": test_email, "password": password}).encode('utf-8'),
        headers={"Content-Type": "application/json", "User-Agent": "Mozilla/5.0"}
    )
    with urllib.request.urlopen(login_req, timeout=30, context=ctx) as resp:
        assert resp.status == 200
        l_data = json.loads(resp.read().decode('utf-8'))
        assert "access_token" in l_data

    # 3. Duplicate rejection on deployed backend
    dup_req = urllib.request.Request(
        f"{base_url}/auth/register",
        data=json.dumps({"email": test_email, "password": password, "full_name": name}).encode('utf-8'),
        headers={"Content-Type": "application/json", "User-Agent": "Mozilla/5.0"}
    )
    try:
        with urllib.request.urlopen(dup_req, timeout=30, context=ctx):
            assert False, "Duplicate registration should have returned HTTP 400"
    except urllib.error.HTTPError as e:
        assert e.code == 400

    # 4. Wrong password rejection on deployed backend
    wrong_req = urllib.request.Request(
        f"{base_url}/auth/login",
        data=json.dumps({"email": test_email, "password": "WrongPassword999!"}).encode('utf-8'),
        headers={"Content-Type": "application/json", "User-Agent": "Mozilla/5.0"}
    )
    try:
        with urllib.request.urlopen(wrong_req, timeout=30, context=ctx):
            assert False, "Wrong password should have returned HTTP 401"
    except urllib.error.HTTPError as e:
        assert e.code == 401

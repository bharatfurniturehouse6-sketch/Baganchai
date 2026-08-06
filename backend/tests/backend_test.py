"""
Bagan Chai backend E2E tests.
Uses public REACT_APP_BACKEND_URL. All endpoints under /api.
"""
import os
import time
import uuid
import requests
import pytest

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL", "").rstrip("/")
if not BASE_URL:
    # try loading from frontend/.env
    from pathlib import Path
    envf = Path("/app/frontend/.env")
    if envf.exists():
        for line in envf.read_text().splitlines():
            if line.startswith("REACT_APP_BACKEND_URL="):
                BASE_URL = line.split("=", 1)[1].strip().rstrip("/")

API = f"{BASE_URL}/api"
ADMIN_EMAIL = "admin@baganchai.com"
ADMIN_PASSWORD = "admin@bagan2026"


@pytest.fixture(scope="session")
def s():
    return requests.Session()


@pytest.fixture(scope="session")
def admin_token(s):
    r = s.post(f"{API}/auth/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD}, timeout=15)
    assert r.status_code == 200, f"Admin login failed: {r.status_code} {r.text}"
    data = r.json()
    assert data["user"]["role"] == "admin"
    return data["token"]


@pytest.fixture(scope="session")
def customer(s):
    email = f"TEST_user_{uuid.uuid4().hex[:8]}@example.com"
    r = s.post(f"{API}/auth/signup", json={
        "name": "Test User", "email": email, "password": "Passw0rd!", "phone": "9999999999"
    }, timeout=15)
    assert r.status_code == 200, f"signup failed: {r.status_code} {r.text}"
    d = r.json()
    assert "token" in d and d["user"]["role"] == "customer"
    return {"token": d["token"], "email": email, "user": d["user"]}


# ------------------ Products ------------------
class TestProducts:
    def test_list_products(self, s):
        r = s.get(f"{API}/products", timeout=15)
        assert r.status_code == 200
        products = r.json()
        assert isinstance(products, list)
        assert len(products) == 18, f"expected exactly 18 seed products, got {len(products)}"
        for p in products:
            assert isinstance(p.get("variants"), list) and len(p["variants"]) >= 1, f"missing variants on {p.get('slug')}"
            assert isinstance(p.get("faqs"), list) and len(p["faqs"]) >= 1, f"missing faqs on {p.get('slug')}"

    def test_product_detail(self, s):
        r = s.get(f"{API}/products/assam-ctc-tea", timeout=15)
        assert r.status_code == 200
        p = r.json()
        assert p["slug"] == "assam-ctc-tea"
        assert "reviews" in p and isinstance(p["reviews"], list)
        assert "related" in p and isinstance(p["related"], list)
        assert len(p["reviews"]) >= 1
        weights = [v["weight"] for v in p["variants"]]
        assert weights == ["150g", "250g", "500g", "1kg"], f"unexpected variants: {weights}"
        assert len(p["faqs"]) >= 4

    def test_search_filter(self, s):
        r = s.get(f"{API}/products?q=assam", timeout=15)
        assert r.status_code == 200
        assert len(r.json()) >= 1


# ------------------ Auth ------------------
class TestAuth:
    def test_admin_login(self, admin_token):
        assert isinstance(admin_token, str) and len(admin_token) > 20

    def test_signup_creates_customer(self, customer):
        assert customer["token"]
        assert customer["user"]["role"] == "customer"

    def test_login_invalid(self, s):
        r = s.post(f"{API}/auth/login", json={"email": "no@x.com", "password": "xx"})
        assert r.status_code == 401


# ------------------ Coupons ------------------
class TestCoupons:
    def test_valid_coupon(self, s):
        r = s.post(f"{API}/coupons/validate", json={"code": "WELCOME10", "subtotal": 1000})
        assert r.status_code == 200
        d = r.json()
        assert d["code"] == "WELCOME10"
        assert 99 <= d["discount"] <= 101

    def test_invalid_coupon(self, s):
        r = s.post(f"{API}/coupons/validate", json={"code": "NOPE", "subtotal": 1000})
        assert r.status_code == 404

    def test_min_order_not_met(self, s):
        r = s.post(f"{API}/coupons/validate", json={"code": "BAGAN500", "subtotal": 100})
        assert r.status_code == 400


# ------------------ Orders ------------------
class TestOrders:
    def test_order_flow(self, s, customer):
        headers = {"Authorization": f"Bearer {customer['token']}"}
        # get a product
        p = s.get(f"{API}/products").json()[0]
        payload = {
            "items": [{"product_id": p["id"], "name": p["name"], "price": p["sale_price"], "quantity": 2, "image": (p.get("images") or [""])[0]}],
            "address": {"line1": "1 test", "line2": "", "city": "Guwahati", "state": "Assam", "pincode": "781001", "country": "India", "phone": "9999999999"},
            "payment_method": "COD",
            "coupon_code": "",
            "subtotal": p["sale_price"] * 2,
            "discount": 0, "shipping": 0,
            "tax": round(p["sale_price"] * 2 * 0.05, 2),
            "total": round(p["sale_price"] * 2 * 1.05, 2),
            "notes": "",
        }
        r = s.post(f"{API}/orders", json=payload, headers=headers)
        assert r.status_code == 200, r.text
        order = r.json()
        assert order["id"].startswith("BC")
        assert order["status"] == "confirmed"
        pytest.order_id = order["id"]

        # list my orders
        r2 = s.get(f"{API}/orders", headers=headers)
        assert r2.status_code == 200
        assert any(o["id"] == order["id"] for o in r2.json())

        # track (public)
        r3 = s.get(f"{API}/orders/track/{order['id']}")
        assert r3.status_code == 200
        assert r3.json()["id"] == order["id"]

    def test_order_requires_auth(self, s):
        r = s.post(f"{API}/orders", json={})
        assert r.status_code in (401, 422)


# ------------------ Inquiries / Newsletter ------------------
class TestInquiries:
    @pytest.mark.parametrize("itype", ["corporate", "bulk", "distributor", "dealer", "franchise", "contact", "career"])
    def test_inquiry_types(self, s, itype):
        r = s.post(f"{API}/inquiries", json={
            "type": itype, "name": "T", "email": f"TEST_{itype}@x.com",
            "phone": "9999999999", "company": "Test", "city": "GHY",
            "quantity": "10kg", "message": "Testing inquiry"
        })
        assert r.status_code == 200, r.text
        assert r.json()["status"] == "ok"

    def test_newsletter(self, s):
        r = s.post(f"{API}/newsletter", json={"email": f"TEST_news_{uuid.uuid4().hex[:6]}@x.com"})
        assert r.status_code == 200


# ------------------ Admin ------------------
class TestAdmin:
    def test_admin_stats(self, s, admin_token):
        r = s.get(f"{API}/admin/stats", headers={"Authorization": f"Bearer {admin_token}"})
        assert r.status_code == 200
        d = r.json()
        for k in ("total_orders", "total_customers", "total_products", "total_revenue"):
            assert k in d

    def test_admin_orders(self, s, admin_token):
        r = s.get(f"{API}/admin/orders", headers={"Authorization": f"Bearer {admin_token}"})
        assert r.status_code == 200
        assert isinstance(r.json(), list)

    def test_admin_inquiries(self, s, admin_token):
        r = s.get(f"{API}/admin/inquiries", headers={"Authorization": f"Bearer {admin_token}"})
        assert r.status_code == 200

    def test_non_admin_forbidden(self, s, customer):
        r = s.get(f"{API}/admin/stats", headers={"Authorization": f"Bearer {customer['token']}"})
        assert r.status_code == 403

    def test_create_and_delete_product(self, s, admin_token):
        h = {"Authorization": f"Bearer {admin_token}"}
        slug = f"test-product-{uuid.uuid4().hex[:6]}"
        payload = {
            "slug": slug, "name": "Test Product", "category": "Test", "description": "d",
            "long_description": "", "benefits": [], "ingredients": [], "brewing_guide": "",
            "mrp": 100, "sale_price": 90, "stock": 5, "weight": "100g",
            "images": [], "tags": [], "is_best_seller": False, "is_featured": False,
        }
        r = s.post(f"{API}/products", json=payload, headers=h)
        assert r.status_code == 200, r.text
        pid = r.json()["id"]
        # confirm
        r2 = s.get(f"{API}/products/{slug}")
        assert r2.status_code == 200
        # delete
        r3 = s.delete(f"{API}/products/{pid}", headers=h)
        assert r3.status_code == 200


# ------------------ Chat ------------------
class TestChat:
    def test_chat_stream(self, s):
        # streaming plain text; read some bytes
        try:
            r = s.post(f"{API}/chat", json={"message": "Suggest a morning tea"}, stream=True, timeout=30)
            assert r.status_code == 200
            chunks = []
            start = time.time()
            for c in r.iter_content(chunk_size=64):
                if c:
                    chunks.append(c)
                if time.time() - start > 20:
                    break
                if sum(len(x) for x in chunks) > 20:
                    break
            body = b"".join(chunks).decode("utf-8", errors="ignore")
            assert len(body) > 0
            assert "[Error:" not in body, f"chat returned error: {body}"
        finally:
            try:
                r.close()
            except Exception:
                pass


# ------------------ Blogs ------------------
class TestBlogs:
    def test_list_blogs(self, s):
        r = s.get(f"{API}/blogs")
        assert r.status_code == 200
        assert len(r.json()) >= 3

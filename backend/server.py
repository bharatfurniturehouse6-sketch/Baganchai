from fastapi import FastAPI, APIRouter, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi.responses import StreamingResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os, logging, uuid, jwt, bcrypt
from pathlib import Path
from pydantic import BaseModel, Field, EmailStr
from typing import List, Optional, Dict, Any
from datetime import datetime, timezone, timedelta

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

JWT_SECRET = os.environ['JWT_SECRET']
JWT_ALG = os.environ['JWT_ALGORITHM']
EMERGENT_LLM_KEY = os.environ.get('EMERGENT_LLM_KEY', '')

app = FastAPI(title="Bagan Chai API")
api_router = APIRouter(prefix="/api")
security = HTTPBearer(auto_error=False)

logger = logging.getLogger("baganchai")
logging.basicConfig(level=logging.INFO)


# =========================== MODELS ===========================
def now_iso():
    return datetime.now(timezone.utc).isoformat()


class UserSignup(BaseModel):
    name: str
    email: EmailStr
    password: str
    phone: Optional[str] = None


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class Address(BaseModel):
    line1: str
    line2: Optional[str] = ""
    city: str
    state: str
    pincode: str
    country: str = "India"
    phone: Optional[str] = ""


class Product(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    slug: str
    name: str
    category: str
    description: str
    long_description: Optional[str] = ""
    benefits: List[str] = []
    ingredients: List[str] = []
    brewing_guide: str = ""
    mrp: float
    sale_price: float
    stock: int = 100
    weight: str = ""
    images: List[str] = []
    tags: List[str] = []
    is_best_seller: bool = False
    is_featured: bool = False
    rating: float = 4.7
    review_count: int = 0
    created_at: str = Field(default_factory=now_iso)


class ProductCreate(BaseModel):
    slug: str
    name: str
    category: str
    description: str
    long_description: Optional[str] = ""
    benefits: List[str] = []
    ingredients: List[str] = []
    brewing_guide: str = ""
    mrp: float
    sale_price: float
    stock: int = 100
    weight: str = ""
    images: List[str] = []
    tags: List[str] = []
    is_best_seller: bool = False
    is_featured: bool = False


class Review(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    product_id: str
    user_name: str
    rating: int
    title: str
    comment: str
    created_at: str = Field(default_factory=now_iso)


class OrderItem(BaseModel):
    product_id: str
    name: str
    price: float
    quantity: int
    image: Optional[str] = ""


class OrderCreate(BaseModel):
    items: List[OrderItem]
    address: Address
    payment_method: str
    coupon_code: Optional[str] = ""
    subtotal: float
    discount: float = 0
    shipping: float = 0
    tax: float
    total: float
    notes: Optional[str] = ""


class InquiryCreate(BaseModel):
    type: str  # corporate | bulk | distributor | dealer | franchise | contact | career
    name: str
    email: EmailStr
    phone: str
    company: Optional[str] = ""
    city: Optional[str] = ""
    quantity: Optional[str] = ""
    message: str


class NewsletterSub(BaseModel):
    email: EmailStr


class ChatMessage(BaseModel):
    message: str
    session_id: Optional[str] = None


# =========================== AUTH ===========================
def hash_pw(password: str) -> str:
    return bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()


def verify_pw(password: str, hashed: str) -> bool:
    try:
        return bcrypt.checkpw(password.encode(), hashed.encode())
    except Exception:
        return False


def make_token(user_id: str, email: str, role: str) -> str:
    payload = {
        "sub": user_id,
        "email": email,
        "role": role,
        "exp": datetime.now(timezone.utc) + timedelta(days=30),
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALG)


async def get_current_user(credentials: Optional[HTTPAuthorizationCredentials] = Depends(security)):
    if not credentials:
        raise HTTPException(401, "Not authenticated")
    try:
        payload = jwt.decode(credentials.credentials, JWT_SECRET, algorithms=[JWT_ALG])
    except Exception:
        raise HTTPException(401, "Invalid token")
    user = await db.users.find_one({"id": payload["sub"]}, {"_id": 0, "password": 0})
    if not user:
        raise HTTPException(401, "User not found")
    return user


async def require_admin(user=Depends(get_current_user)):
    if user.get("role") != "admin":
        raise HTTPException(403, "Admin only")
    return user


@api_router.post("/auth/signup")
async def signup(data: UserSignup):
    existing = await db.users.find_one({"email": data.email})
    if existing:
        raise HTTPException(400, "Email already registered")
    user = {
        "id": str(uuid.uuid4()),
        "name": data.name,
        "email": data.email,
        "phone": data.phone or "",
        "password": hash_pw(data.password),
        "role": "customer",
        "addresses": [],
        "wishlist": [],
        "created_at": now_iso(),
    }
    await db.users.insert_one(user)
    token = make_token(user["id"], user["email"], user["role"])
    return {"token": token, "user": {k: v for k, v in user.items() if k not in ("password", "_id")}}


@api_router.post("/auth/login")
async def login(data: UserLogin):
    user = await db.users.find_one({"email": data.email})
    if not user or not verify_pw(data.password, user["password"]):
        raise HTTPException(401, "Invalid credentials")
    token = make_token(user["id"], user["email"], user["role"])
    return {"token": token, "user": {k: v for k, v in user.items() if k not in ("password", "_id")}}


@api_router.get("/auth/me")
async def me(user=Depends(get_current_user)):
    return user


# =========================== PRODUCTS ===========================
@api_router.get("/products")
async def list_products(category: Optional[str] = None, tag: Optional[str] = None, q: Optional[str] = None):
    query = {}
    if category and category != "all":
        query["category"] = category
    if tag:
        query["tags"] = tag
    if q:
        query["$or"] = [{"name": {"$regex": q, "$options": "i"}}, {"description": {"$regex": q, "$options": "i"}}]
    items = await db.products.find(query, {"_id": 0}).to_list(500)
    return items


@api_router.get("/products/{slug}")
async def get_product(slug: str):
    p = await db.products.find_one({"slug": slug}, {"_id": 0})
    if not p:
        raise HTTPException(404, "Not found")
    reviews = await db.reviews.find({"product_id": p["id"]}, {"_id": 0}).to_list(100)
    p["reviews"] = reviews
    related = await db.products.find({"category": p["category"], "id": {"$ne": p["id"]}}, {"_id": 0}).limit(4).to_list(4)
    p["related"] = related
    return p


@api_router.post("/products", dependencies=[Depends(require_admin)])
async def create_product(data: ProductCreate):
    p = Product(**data.model_dump())
    doc = p.model_dump()
    await db.products.insert_one(doc)
    return {k: v for k, v in doc.items() if k != "_id"}


@api_router.put("/products/{pid}", dependencies=[Depends(require_admin)])
async def update_product(pid: str, data: ProductCreate):
    r = await db.products.update_one({"id": pid}, {"$set": data.model_dump()})
    if r.matched_count == 0:
        raise HTTPException(404, "Not found")
    return {"status": "ok"}


@api_router.delete("/products/{pid}", dependencies=[Depends(require_admin)])
async def delete_product(pid: str):
    await db.products.delete_one({"id": pid})
    return {"status": "ok"}


# =========================== ORDERS ===========================
@api_router.post("/orders")
async def create_order(data: OrderCreate, user=Depends(get_current_user)):
    order_id = "BC" + str(uuid.uuid4())[:8].upper()
    order = {
        "id": order_id,
        "user_id": user["id"],
        "user_email": user["email"],
        "user_name": user["name"],
        "items": [i.model_dump() for i in data.items],
        "address": data.address.model_dump(),
        "payment_method": data.payment_method,
        "coupon_code": data.coupon_code,
        "subtotal": data.subtotal,
        "discount": data.discount,
        "shipping": data.shipping,
        "tax": data.tax,
        "total": data.total,
        "status": "confirmed",
        "notes": data.notes,
        "created_at": now_iso(),
    }
    await db.orders.insert_one(order)
    return {k: v for k, v in order.items() if k != "_id"}


@api_router.get("/orders")
async def my_orders(user=Depends(get_current_user)):
    orders = await db.orders.find({"user_id": user["id"]}, {"_id": 0}).sort("created_at", -1).to_list(100)
    return orders


@api_router.get("/orders/track/{order_id}")
async def track_order(order_id: str):
    o = await db.orders.find_one({"id": order_id}, {"_id": 0})
    if not o:
        raise HTTPException(404, "Order not found")
    return o


@api_router.get("/admin/orders", dependencies=[Depends(require_admin)])
async def all_orders():
    return await db.orders.find({}, {"_id": 0}).sort("created_at", -1).to_list(500)


@api_router.put("/admin/orders/{oid}/status", dependencies=[Depends(require_admin)])
async def update_order_status(oid: str, body: Dict[str, Any]):
    await db.orders.update_one({"id": oid}, {"$set": {"status": body.get("status")}})
    return {"status": "ok"}


# =========================== WISHLIST ===========================
@api_router.post("/wishlist/{product_id}")
async def add_wishlist(product_id: str, user=Depends(get_current_user)):
    await db.users.update_one({"id": user["id"]}, {"$addToSet": {"wishlist": product_id}})
    return {"status": "ok"}


@api_router.delete("/wishlist/{product_id}")
async def rm_wishlist(product_id: str, user=Depends(get_current_user)):
    await db.users.update_one({"id": user["id"]}, {"$pull": {"wishlist": product_id}})
    return {"status": "ok"}


@api_router.get("/wishlist")
async def get_wishlist(user=Depends(get_current_user)):
    u = await db.users.find_one({"id": user["id"]}, {"_id": 0, "wishlist": 1})
    ids = u.get("wishlist", []) if u else []
    items = await db.products.find({"id": {"$in": ids}}, {"_id": 0}).to_list(100)
    return items


# =========================== COUPONS ===========================
@api_router.post("/coupons/validate")
async def validate_coupon(body: Dict[str, Any]):
    code = body.get("code", "").upper()
    subtotal = float(body.get("subtotal", 0))
    coupon = await db.coupons.find_one({"code": code, "active": True}, {"_id": 0})
    if not coupon:
        raise HTTPException(404, "Invalid coupon")
    if subtotal < coupon.get("min_order", 0):
        raise HTTPException(400, f"Minimum order ₹{coupon['min_order']}")
    if coupon["type"] == "percent":
        discount = subtotal * coupon["value"] / 100
        if coupon.get("max_discount"):
            discount = min(discount, coupon["max_discount"])
    else:
        discount = coupon["value"]
    return {"discount": round(discount, 2), "code": code, "description": coupon.get("description", "")}


# =========================== INQUIRIES ===========================
@api_router.post("/inquiries")
async def create_inquiry(data: InquiryCreate):
    doc = {"id": str(uuid.uuid4()), **data.model_dump(), "created_at": now_iso(), "status": "new"}
    await db.inquiries.insert_one(doc)
    return {"status": "ok", "id": doc["id"]}


@api_router.get("/admin/inquiries", dependencies=[Depends(require_admin)])
async def list_inquiries():
    return await db.inquiries.find({}, {"_id": 0}).sort("created_at", -1).to_list(500)


# =========================== NEWSLETTER ===========================
@api_router.post("/newsletter")
async def newsletter(data: NewsletterSub):
    await db.newsletter.update_one({"email": data.email}, {"$set": {"email": data.email, "created_at": now_iso()}}, upsert=True)
    return {"status": "ok"}


# =========================== BLOG ===========================
@api_router.get("/blogs")
async def list_blogs():
    return await db.blogs.find({}, {"_id": 0}).sort("created_at", -1).to_list(50)


@api_router.get("/blogs/{slug}")
async def get_blog(slug: str):
    b = await db.blogs.find_one({"slug": slug}, {"_id": 0})
    if not b:
        raise HTTPException(404, "Not found")
    return b


# =========================== ADMIN STATS ===========================
@api_router.get("/admin/stats", dependencies=[Depends(require_admin)])
async def admin_stats():
    total_orders = await db.orders.count_documents({})
    total_customers = await db.users.count_documents({"role": "customer"})
    total_products = await db.products.count_documents({})
    revenue_pipeline = [{"$group": {"_id": None, "total": {"$sum": "$total"}}}]
    rev = await db.orders.aggregate(revenue_pipeline).to_list(1)
    total_revenue = rev[0]["total"] if rev else 0
    recent_orders = await db.orders.find({}, {"_id": 0}).sort("created_at", -1).limit(5).to_list(5)
    return {
        "total_orders": total_orders,
        "total_customers": total_customers,
        "total_products": total_products,
        "total_revenue": round(total_revenue, 2),
        "recent_orders": recent_orders,
    }


# =========================== AI CHAT ===========================
@api_router.post("/chat")
async def chat(data: ChatMessage):
    from emergentintegrations.llm.chat import LlmChat, UserMessage, TextDelta, StreamDone

    session_id = data.session_id or str(uuid.uuid4())
    system_msg = (
        "You are Bagan, the warm and knowledgeable AI concierge for Bagan Chai — a premium Assam tea brand. "
        "Tagline: 'Pure Assam. Pure Taste. Pure Trust.' Help customers with product recommendations, brewing guides, "
        "tea benefits, orders, corporate/bulk inquiries, and shipping. Products include Premium Assam CTC Tea (250g, 500g, 1kg), "
        "Masala Tea, Elaichi Tea, Ginger Tea, Green Tea, Royal Gold Tea, Breakfast Tea, Gift Boxes, Corporate & Bulk packs. "
        "Contact: +91 86877 70854, assambaganchai@gmail.com. Keep replies concise, elegant and helpful."
    )
    chat_client = LlmChat(api_key=EMERGENT_LLM_KEY, session_id=session_id, system_message=system_msg).with_model("anthropic", "claude-sonnet-4-6")

    async def gen():
        try:
            async for ev in chat_client.stream_message(UserMessage(text=data.message)):
                if isinstance(ev, TextDelta):
                    yield ev.content
                elif isinstance(ev, StreamDone):
                    break
        except Exception as e:
            yield f"[Error: {str(e)}]"

    return StreamingResponse(gen(), media_type="text/plain", headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"})


# =========================== SEED ===========================
SEED_PRODUCTS = [
    {"slug": "premium-assam-ctc-250g", "name": "Premium Assam CTC Tea 250g", "category": "CTC Tea", "weight": "250g",
     "description": "Bright, brisk and full-bodied CTC from the heart of Assam.",
     "long_description": "Sourced from single-estate gardens in the Brahmaputra valley, our signature CTC delivers a rich amber liquor with malty depth and a lingering finish. Perfect for that first morning cup.",
     "benefits": ["Antioxidant rich", "Boosts alertness", "Supports heart health", "Aids metabolism"],
     "ingredients": ["100% Assam CTC Tea"],
     "brewing_guide": "1 tsp per cup. Water at 95°C. Steep 3-4 minutes. Add milk & sugar to taste.",
     "mrp": 349, "sale_price": 299, "stock": 120,
     "images": ["https://images.unsplash.com/photo-1518881922778-bacb4debc3d7?auto=format&fit=crop&w=900&q=80"],
     "tags": ["assam", "ctc"], "is_best_seller": True, "is_featured": True, "rating": 4.8, "review_count": 128},
    {"slug": "premium-assam-ctc-500g", "name": "Premium Assam CTC Tea 500g", "category": "CTC Tea", "weight": "500g",
     "description": "Value pack of our signature Assam CTC for daily indulgence.",
     "long_description": "The same premium single-estate CTC in a larger pack. Ideal for households that begin every day with a proper cup.",
     "benefits": ["Antioxidant rich", "Boosts alertness", "Long-lasting freshness"],
     "ingredients": ["100% Assam CTC Tea"],
     "brewing_guide": "1 tsp per cup. Water at 95°C. Steep 3-4 minutes. Add milk & sugar to taste.",
     "mrp": 599, "sale_price": 499, "stock": 90,
     "images": ["https://images.unsplash.com/photo-1594631252845-29fc4cc8cde9?auto=format&fit=crop&w=900&q=80"],
     "tags": ["assam", "ctc"], "is_best_seller": True, "is_featured": True, "rating": 4.7, "review_count": 92},
    {"slug": "premium-assam-ctc-1kg", "name": "Premium Assam CTC Tea 1kg", "category": "CTC Tea", "weight": "1kg",
     "description": "Family-size pack of our signature Assam CTC.",
     "long_description": "A month's supply of luxury. Same estate, same craftsmanship, thoughtfully packed to preserve aroma.",
     "benefits": ["Antioxidant rich", "Rich malty flavor", "Freshness-locked pouch"],
     "ingredients": ["100% Assam CTC Tea"],
     "brewing_guide": "1 tsp per cup. Water at 95°C. Steep 3-4 minutes.",
     "mrp": 1099, "sale_price": 899, "stock": 60,
     "images": ["https://images.unsplash.com/photo-1597481499750-3e6b22637e12?auto=format&fit=crop&w=900&q=80"],
     "tags": ["assam", "ctc", "family"], "is_featured": True, "rating": 4.9, "review_count": 61},
    {"slug": "masala-tea", "name": "Masala Tea", "category": "Flavoured", "weight": "250g",
     "description": "Traditional Indian masala chai with aromatic hand-ground spices.",
     "long_description": "Cardamom, cinnamon, cloves, black pepper and ginger blended with premium Assam CTC. A warming cup of India.",
     "benefits": ["Aids digestion", "Warms the body", "Immunity support"],
     "ingredients": ["Assam CTC", "Cardamom", "Cinnamon", "Cloves", "Black Pepper", "Ginger"],
     "brewing_guide": "Boil 1 cup water + 1 cup milk. Add 2 tsp masala tea. Simmer 3 min. Strain.",
     "mrp": 449, "sale_price": 379, "stock": 80,
     "images": ["https://images.unsplash.com/photo-1594631252845-29fc4cc8cde9?auto=format&fit=crop&w=900&q=80"],
     "tags": ["masala", "spiced"], "is_best_seller": True, "rating": 4.8, "review_count": 74},
    {"slug": "elaichi-tea", "name": "Elaichi Tea", "category": "Flavoured", "weight": "250g",
     "description": "Fragrant green cardamom infused Assam tea.",
     "long_description": "Premium Assam CTC gently married with green cardamom pods. Delicate, aromatic, calming.",
     "benefits": ["Freshens breath", "Aids digestion", "Calming aroma"],
     "ingredients": ["Assam CTC", "Green Cardamom"],
     "brewing_guide": "1 tsp per cup. Water at 95°C. Steep 3-4 minutes.",
     "mrp": 429, "sale_price": 359, "stock": 70,
     "images": ["https://images.unsplash.com/photo-1547825407-2d060104b7f8?auto=format&fit=crop&w=900&q=80"],
     "tags": ["cardamom", "flavored"], "rating": 4.7, "review_count": 45},
    {"slug": "ginger-tea", "name": "Ginger Tea", "category": "Flavoured", "weight": "250g",
     "description": "Spicy, warming ginger blended with robust Assam tea.",
     "long_description": "Sun-dried ginger and premium Assam CTC. The perfect immunity companion for monsoons.",
     "benefits": ["Immunity boost", "Anti-inflammatory", "Sore throat relief"],
     "ingredients": ["Assam CTC", "Dried Ginger"],
     "brewing_guide": "1 tsp per cup. Water at 95°C. Steep 3-5 minutes.",
     "mrp": 429, "sale_price": 359, "stock": 75,
     "images": ["https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=900&q=80"],
     "tags": ["ginger", "wellness"], "rating": 4.6, "review_count": 51},
    {"slug": "green-tea", "name": "Green Tea", "category": "Green Tea", "weight": "100g",
     "description": "Delicate Assam green tea, high in antioxidants.",
     "long_description": "Hand-plucked young leaves, minimally oxidised to preserve grassy notes and catechins.",
     "benefits": ["Rich in antioxidants", "Supports metabolism", "Detox friendly"],
     "ingredients": ["100% Assam Green Tea Leaves"],
     "brewing_guide": "Water at 80°C. 1 tsp per cup. Steep 2-3 minutes. No milk.",
     "mrp": 549, "sale_price": 449, "stock": 55,
     "images": ["https://images.unsplash.com/photo-1627435601361-ec25f5b1d0e5?auto=format&fit=crop&w=900&q=80"],
     "tags": ["green", "wellness"], "is_featured": True, "rating": 4.5, "review_count": 39},
    {"slug": "royal-gold-tea", "name": "Royal Gold Tea", "category": "Premium", "weight": "200g",
     "description": "Our finest tippy golden leaf reserve. A collectors' cup.",
     "long_description": "Curated from the highest elevations of a single garden. Golden tips, honeyed liquor, extraordinary depth.",
     "benefits": ["Refined flavor", "Golden liquor", "Reserve grade"],
     "ingredients": ["Single Estate Golden Tips Assam Tea"],
     "brewing_guide": "1 tsp per cup. Water at 95°C. Steep 3-4 minutes. Best without milk to appreciate character.",
     "mrp": 1299, "sale_price": 1099, "stock": 30,
     "images": ["https://images.unsplash.com/photo-1567922045116-2a00fae2ed03?auto=format&fit=crop&w=900&q=80"],
     "tags": ["reserve", "gift"], "is_featured": True, "rating": 5.0, "review_count": 22},
    {"slug": "breakfast-tea", "name": "Breakfast Tea", "category": "Blends", "weight": "250g",
     "description": "Robust morning blend to start the day strong.",
     "long_description": "A bold blend crafted to stand up to milk and sugar. Bright, brisk and unmistakably Assam.",
     "benefits": ["Energy boost", "Full-bodied", "Milk-friendly"],
     "ingredients": ["Assam CTC Blend"],
     "brewing_guide": "1 tsp per cup. Water at 95°C. Steep 3-4 min. Add milk & sugar to taste.",
     "mrp": 399, "sale_price": 329, "stock": 100,
     "images": ["https://images.unsplash.com/photo-1571934811356-5cc061b6821f?auto=format&fit=crop&w=900&q=80"],
     "tags": ["breakfast", "morning"], "is_best_seller": True, "rating": 4.7, "review_count": 88},
    {"slug": "premium-gift-box", "name": "Premium Gift Box", "category": "Gift", "weight": "Assorted",
     "description": "Curated luxury gifting box with a selection of our finest teas.",
     "long_description": "Presented in a handcrafted wooden box: Royal Gold, Masala, Elaichi and Green tea. A gift of ritual and refinement.",
     "benefits": ["Luxury gifting", "Curated selection", "Handcrafted box"],
     "ingredients": ["Assorted Premium Teas"],
     "brewing_guide": "See individual tea guides included in the box.",
     "mrp": 2499, "sale_price": 1999, "stock": 25,
     "images": ["https://images.unsplash.com/photo-1541696432-82c6da8ce7bf?auto=format&fit=crop&w=900&q=80"],
     "tags": ["gift", "premium"], "is_featured": True, "rating": 4.9, "review_count": 31},
    {"slug": "corporate-pack", "name": "Corporate Pack", "category": "Corporate", "weight": "5kg",
     "description": "Curated corporate gifting pack with brand personalisation.",
     "long_description": "Ideal for corporate gifting, employee wellness and client appreciation. Custom labels available.",
     "benefits": ["Custom branding", "Bulk value", "Impress clients"],
     "ingredients": ["Assam CTC, Masala Tea, Green Tea"],
     "brewing_guide": "Refer to individual tea instructions.",
     "mrp": 9999, "sale_price": 7999, "stock": 40,
     "images": ["https://images.unsplash.com/photo-1519925610903-381054cc2a1c?auto=format&fit=crop&w=900&q=80"],
     "tags": ["corporate", "bulk"], "rating": 4.8, "review_count": 14},
    {"slug": "bulk-pack", "name": "Bulk Pack", "category": "Bulk", "weight": "10kg",
     "description": "Wholesale-grade Assam CTC for cafes, offices and resellers.",
     "long_description": "Direct-from-garden bulk supply. Freshness sealed. Volume pricing.",
     "benefits": ["Wholesale price", "Fresh from garden", "Volume-friendly"],
     "ingredients": ["Assam CTC"],
     "brewing_guide": "1 tsp per cup. Water at 95°C. Steep 3-4 minutes.",
     "mrp": 6999, "sale_price": 5499, "stock": 50,
     "images": ["https://images.unsplash.com/photo-1594631252845-29fc4cc8cde9?auto=format&fit=crop&w=900&q=80"],
     "tags": ["bulk", "wholesale"], "rating": 4.7, "review_count": 9},
]

SEED_BLOGS = [
    {"slug": "art-of-assam-tea", "title": "The Art of Assam Tea", "excerpt": "Discover the craft behind a single-estate cup.",
     "cover": "https://images.unsplash.com/photo-1522747776116-64ee03be1dad?auto=format&fit=crop&w=1200&q=80",
     "content": "Assam tea is more than a beverage — it's a heritage. From the mist-covered gardens along the Brahmaputra to your morning cup, every leaf tells a story of centuries of craftsmanship. Our estates use traditional cultivation, careful plucking and modern CTC processing to bring out the malty, brisk character Assam is world-famous for.\n\nThe secret lies in the terroir — humid climate, fertile soil and altitude — combined with the two flushes each year that produce leaves of exceptional character.",
     "author": "Bagan Team", "created_at": now_iso()},
    {"slug": "brewing-perfect-chai", "title": "Brewing the Perfect Cup of Chai", "excerpt": "Step-by-step guide to a flawless brew.",
     "cover": "https://images.unsplash.com/photo-1571934811356-5cc061b6821f?auto=format&fit=crop&w=1200&q=80",
     "content": "1. Fresh water at 95°C.\n2. One heaped teaspoon per cup.\n3. Steep for exactly 3-4 minutes.\n4. Add milk and sugar to taste. For a stronger masala chai, boil water and milk together with spices before adding the tea.",
     "author": "Bagan Team", "created_at": now_iso()},
    {"slug": "tea-and-wellness", "title": "Tea & Wellness: Daily Rituals", "excerpt": "How a cup shapes body, mind and mood.",
     "cover": "https://images.unsplash.com/photo-1627435601361-ec25f5b1d0e5?auto=format&fit=crop&w=1200&q=80",
     "content": "Tea is one of the most studied beverages for its wellness benefits — antioxidants, mindful calm, gentle energy without the crash. Build a daily ritual: morning breakfast tea for focus, an afternoon green tea for balance, and a warm masala at dusk to unwind.",
     "author": "Bagan Team", "created_at": now_iso()},
]

SEED_COUPONS = [
    {"code": "WELCOME10", "type": "percent", "value": 10, "min_order": 499, "max_discount": 200, "active": True, "description": "10% off on your first order"},
    {"code": "BAGAN500", "type": "flat", "value": 500, "min_order": 2499, "active": True, "description": "Flat ₹500 off on orders above ₹2499"},
    {"code": "FREESHIP", "type": "flat", "value": 100, "min_order": 999, "active": True, "description": "Free shipping on orders above ₹999"},
]


@app.on_event("startup")
async def seed_data():
    # Seed admin
    if not await db.users.find_one({"email": "admin@baganchai.com"}):
        await db.users.insert_one({
            "id": str(uuid.uuid4()),
            "name": "Admin",
            "email": "admin@baganchai.com",
            "phone": "+918687770854",
            "password": hash_pw("admin@bagan2026"),
            "role": "admin",
            "addresses": [], "wishlist": [], "created_at": now_iso(),
        })
    # Seed products
    if await db.products.count_documents({}) == 0:
        for p in SEED_PRODUCTS:
            doc = {"id": str(uuid.uuid4()), **p, "created_at": now_iso()}
            await db.products.insert_one(doc)
            # Seed a few reviews
            for i, review in enumerate([
                {"user_name": "Ananya S.", "rating": 5, "title": "Best chai ever!", "comment": "Aromatic, malty, exactly what I wanted."},
                {"user_name": "Rahul K.", "rating": 5, "title": "Excellent quality", "comment": "Feels premium. Packaging is beautiful too."},
                {"user_name": "Meera D.", "rating": 4, "title": "Loved it", "comment": "Great taste, will order again."},
            ]):
                await db.reviews.insert_one({"id": str(uuid.uuid4()), "product_id": doc["id"], **review, "created_at": now_iso()})
    # Seed blogs
    if await db.blogs.count_documents({}) == 0:
        for b in SEED_BLOGS:
            await db.blogs.insert_one({"id": str(uuid.uuid4()), **b})
    # Seed coupons
    if await db.coupons.count_documents({}) == 0:
        await db.coupons.insert_many([{"id": str(uuid.uuid4()), **c} for c in SEED_COUPONS])
    logger.info("Seed complete.")


@api_router.get("/")
async def root():
    return {"brand": "Bagan Chai", "tagline": "Pure Assam. Pure Taste. Pure Trust."}


app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("shutdown")
async def shutdown():
    client.close()

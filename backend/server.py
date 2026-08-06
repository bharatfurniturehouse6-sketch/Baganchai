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
    variants: List[Dict[str, Any]] = []
    faqs: List[Dict[str, str]] = []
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
    variants: List[Dict[str, Any]] = []
    faqs: List[Dict[str, str]] = []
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
        "tea benefits, orders, corporate/bulk inquiries, and shipping. "
        "Our CURRENT catalogue (recommend ONLY from this list): "
        "Assam CTC Tea (150g/250g/500g/1kg — signature kadak), Assam Premium Leaf Tea, Assam Orthodox Tea, "
        "Masala Chai, Cardamom Tea, Ginger Tea, Elaichi Chai, Green Tea, Black Tea, Darjeeling Tea, "
        "English Breakfast Tea, Earl Grey Tea, Lemon Tea, Tulsi Tea, Herbal Tea, Kashmiri Kahwa, Chamomile Tea, Hibiscus Tea. "
        "Do NOT invent products. Contact: +91 86877 70854, assambaganchai@gmail.com. "
        "Keep replies concise, elegant and helpful."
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
BRAND_CTC_MAIN = "https://customer-assets-wrfwihn1.emergentagent.net/job_bagan-chai-tea/artifacts/qt7sk5y1_IMG_5678.png"
BRAND_CTC_LIFESTYLE = "https://customer-assets-wrfwihn1.emergentagent.net/job_bagan-chai-tea/artifacts/7nf7r6sj_IMG_5679.png"

def variants(base_mrp, base_sale, weights):
    out = []
    for w, mult in weights:
        out.append({"weight": w, "mrp": round(base_mrp * mult), "sale_price": round(base_sale * mult), "stock": 100})
    return out

_DEFAULT_FAQ = [
    {"q": "Is this tea 100% natural?", "a": "Yes — no additives, flavour extenders or fillers. Only real tea leaves and, where mentioned, real botanicals."},
    {"q": "How should I store it?", "a": "In an airtight container, away from sunlight, moisture and strong smells. Reseal the pouch after each use."},
    {"q": "What is the shelf life?", "a": "Best within 12 months of the manufacture date printed on the pouch."},
    {"q": "Do you ship pan-India?", "a": "Yes — we ship to all Indian pincodes with reliable courier partners."},
]

SEED_PRODUCTS = [
    {"slug": "assam-ctc-tea", "name": "Assam CTC Tea", "category": "Assam CTC Tea",
     "description": "Bright, brisk, malty CTC from the heart of Assam. Bagan Chai's signature morning cup.",
     "long_description": "Sourced from single-estate gardens along the Brahmaputra, our Assam CTC delivers a rich amber liquor with a full-bodied malty character and a lingering finish. Kadak, aromatic and unmistakably Assam — the way it's meant to be.",
     "benefits": ["Bold, malty, kadak cup", "Rich in antioxidants", "Perfect with milk & sugar", "Freshness-sealed pouch"],
     "ingredients": ["100% Assam CTC Tea Leaves"],
     "brewing_guide": "Boil 1 cup water. Add 1 tsp tea + ½ cup milk. Simmer 3-4 minutes. Strain and serve.",
     "mrp": 149, "sale_price": 129, "stock": 200, "weight": "150g",
     "variants": [{"weight": "150g", "mrp": 149, "sale_price": 129, "stock": 200},
                  {"weight": "250g", "mrp": 249, "sale_price": 219, "stock": 180},
                  {"weight": "500g", "mrp": 499, "sale_price": 429, "stock": 120},
                  {"weight": "1kg", "mrp": 899, "sale_price": 799, "stock": 80}],
     "images": [BRAND_CTC_MAIN, BRAND_CTC_LIFESTYLE, BRAND_CTC_MAIN],
     "tags": ["assam", "ctc", "kadak"], "is_best_seller": True, "is_featured": True, "rating": 4.9, "review_count": 186,
     "faqs": _DEFAULT_FAQ + [{"q": "Is this the same tea seen in TV kitchens?", "a": "This is a garden-fresh CTC — bolder and finer than mass-market blends."}]},

    {"slug": "assam-premium-leaf-tea", "name": "Assam Premium Leaf Tea", "category": "Assam Premium Leaf Tea",
     "description": "Long-leaf premium Assam with a smooth, honeyed body.",
     "long_description": "A whole-leaf Assam that steeps into a bright amber cup with notes of honey and malt. The connoisseur's alternative to CTC — best enjoyed without milk to appreciate its refinement.",
     "benefits": ["Whole-leaf grade", "Smooth honeyed body", "Antioxidant-rich"],
     "ingredients": ["Single-Estate Assam Whole-Leaf Black Tea"],
     "brewing_guide": "Water at 95°C. 1 tsp per cup. Steep 3-4 minutes. Milk optional.",
     "mrp": 299, "sale_price": 249, "stock": 120, "weight": "100g",
     "variants": [{"weight": "100g", "mrp": 299, "sale_price": 249, "stock": 120},
                  {"weight": "250g", "mrp": 649, "sale_price": 549, "stock": 90},
                  {"weight": "500g", "mrp": 1199, "sale_price": 999, "stock": 60}],
     "images": ["https://images.unsplash.com/photo-1594631252845-29fc4cc8cde9?auto=format&fit=crop&w=1200&q=80",
                "https://images.unsplash.com/photo-1519865885898-a54a6f2c7eea?auto=format&fit=crop&w=1200&q=80"],
     "tags": ["assam", "premium", "leaf"], "is_featured": True, "rating": 4.8, "review_count": 74, "faqs": _DEFAULT_FAQ},

    {"slug": "assam-orthodox-tea", "name": "Assam Orthodox Tea", "category": "Assam Orthodox Tea",
     "description": "Traditional orthodox rolling — nuanced, aromatic, refined.",
     "long_description": "Hand-rolled orthodox Assam. Longer leaf, gentler flavour, complex aroma. A meditative cup for slow mornings.",
     "benefits": ["Traditional orthodox process", "Complex aroma", "Reserve grade"],
     "ingredients": ["Orthodox Assam Whole Leaves"],
     "brewing_guide": "Water at 95°C. 1 tsp per cup. Steep 4 minutes. Preferably without milk.",
     "mrp": 349, "sale_price": 289, "stock": 90, "weight": "100g",
     "variants": [{"weight": "100g", "mrp": 349, "sale_price": 289, "stock": 90},
                  {"weight": "250g", "mrp": 799, "sale_price": 649, "stock": 60}],
     "images": ["https://images.unsplash.com/photo-1597481499750-3e6b22637e12?auto=format&fit=crop&w=1200&q=80",
                "https://images.unsplash.com/photo-1571934811356-5cc061b6821f?auto=format&fit=crop&w=1200&q=80"],
     "tags": ["orthodox", "assam"], "rating": 4.7, "review_count": 41, "faqs": _DEFAULT_FAQ},

    {"slug": "masala-chai", "name": "Masala Chai", "category": "Masala Chai",
     "description": "Traditional hand-ground masala with a bold Assam base.",
     "long_description": "Cardamom, cinnamon, cloves, black pepper and ginger, hand-ground and blended with our premium Assam CTC. A warming cup of India, exactly the way grandma made it.",
     "benefits": ["Aids digestion", "Warming spices", "Immunity support", "Perfect kadak masala chai"],
     "ingredients": ["Assam CTC", "Cardamom", "Cinnamon", "Cloves", "Black Pepper", "Ginger"],
     "brewing_guide": "Boil 1 cup water + 1 cup milk. Add 2 tsp masala chai. Simmer 3 minutes. Strain.",
     "mrp": 249, "sale_price": 199, "stock": 150, "weight": "100g",
     "variants": [{"weight": "100g", "mrp": 249, "sale_price": 199, "stock": 150},
                  {"weight": "250g", "mrp": 549, "sale_price": 449, "stock": 100}],
     "images": ["https://images.unsplash.com/photo-1571934811356-5cc061b6821f?auto=format&fit=crop&w=1200&q=80",
                "https://images.unsplash.com/photo-1567016548449-133e6f6ebb31?auto=format&fit=crop&w=1200&q=80"],
     "tags": ["masala", "spiced"], "is_best_seller": True, "is_featured": True, "rating": 4.9, "review_count": 132, "faqs": _DEFAULT_FAQ},

    {"slug": "cardamom-tea", "name": "Cardamom Tea", "category": "Cardamom Tea",
     "description": "Fragrant green cardamom blended with premium Assam.",
     "long_description": "Pure green cardamom pods, gently married with our Assam CTC. Delicate, aromatic, calming — a chai for evenings.",
     "benefits": ["Aromatic & calming", "Aids digestion", "Freshens breath"],
     "ingredients": ["Assam CTC", "Green Cardamom"],
     "brewing_guide": "1 tsp per cup. Boil with milk & water 3 minutes. Strain and serve.",
     "mrp": 279, "sale_price": 229, "stock": 110, "weight": "100g",
     "variants": [{"weight": "100g", "mrp": 279, "sale_price": 229, "stock": 110},
                  {"weight": "250g", "mrp": 599, "sale_price": 499, "stock": 80}],
     "images": ["https://images.unsplash.com/photo-1547825407-2d060104b7f8?auto=format&fit=crop&w=1200&q=80",
                "https://images.unsplash.com/photo-1594631252845-29fc4cc8cde9?auto=format&fit=crop&w=1200&q=80"],
     "tags": ["cardamom", "flavoured"], "rating": 4.7, "review_count": 58, "faqs": _DEFAULT_FAQ},

    {"slug": "ginger-tea", "name": "Ginger Tea", "category": "Ginger Tea",
     "description": "Warming ginger + robust Assam CTC. Made for monsoons.",
     "long_description": "Sun-dried ginger and premium Assam CTC. A spicy, warming cup that soothes the throat and lifts the spirit.",
     "benefits": ["Immunity boost", "Anti-inflammatory", "Sore throat relief", "Perfect for monsoons"],
     "ingredients": ["Assam CTC", "Dried Ginger"],
     "brewing_guide": "1 tsp per cup. Boil with milk & water 3-4 minutes. Strain.",
     "mrp": 269, "sale_price": 219, "stock": 130, "weight": "100g",
     "variants": [{"weight": "100g", "mrp": 269, "sale_price": 219, "stock": 130},
                  {"weight": "250g", "mrp": 599, "sale_price": 489, "stock": 90}],
     "images": ["https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=1200&q=80",
                "https://images.unsplash.com/photo-1597481499750-3e6b22637e12?auto=format&fit=crop&w=1200&q=80"],
     "tags": ["ginger", "wellness"], "is_best_seller": True, "rating": 4.8, "review_count": 96, "faqs": _DEFAULT_FAQ},

    {"slug": "elaichi-chai", "name": "Elaichi Chai", "category": "Elaichi Chai",
     "description": "Classic elaichi (green cardamom) chai blend.",
     "long_description": "A stronger, more indulgent version of our cardamom tea — with a higher dose of freshly crushed elaichi for a truly perfumed cup.",
     "benefits": ["Rich aroma", "Warming & calming", "Traditional recipe"],
     "ingredients": ["Assam CTC", "Green Cardamom (higher blend)"],
     "brewing_guide": "1 tsp per cup. Boil with milk & water 3 minutes. Strain and serve.",
     "mrp": 299, "sale_price": 249, "stock": 100, "weight": "100g",
     "variants": [{"weight": "100g", "mrp": 299, "sale_price": 249, "stock": 100},
                  {"weight": "250g", "mrp": 649, "sale_price": 549, "stock": 70}],
     "images": ["https://images.unsplash.com/photo-1567016548449-133e6f6ebb31?auto=format&fit=crop&w=1200&q=80",
                "https://images.unsplash.com/photo-1547825407-2d060104b7f8?auto=format&fit=crop&w=1200&q=80"],
     "tags": ["elaichi", "cardamom"], "rating": 4.7, "review_count": 47, "faqs": _DEFAULT_FAQ},

    {"slug": "green-tea", "name": "Green Tea", "category": "Green Tea",
     "description": "Delicate Assam green tea — clean, grassy, antioxidant-rich.",
     "long_description": "Young leaves, hand-plucked and minimally oxidised. A clean, grassy cup high in catechins and gentle caffeine.",
     "benefits": ["High in antioxidants", "Supports metabolism", "Calm focus"],
     "ingredients": ["100% Assam Green Tea Leaves"],
     "brewing_guide": "Water at 80°C. 1 tsp per cup. Steep 2-3 minutes. Never add milk.",
     "mrp": 349, "sale_price": 279, "stock": 130, "weight": "100g",
     "variants": [{"weight": "100g", "mrp": 349, "sale_price": 279, "stock": 130},
                  {"weight": "250g", "mrp": 749, "sale_price": 599, "stock": 90}],
     "images": ["https://images.unsplash.com/photo-1627435601361-ec25f5b1d0e5?auto=format&fit=crop&w=1200&q=80",
                "https://images.unsplash.com/photo-1556679343-c1c1c9308e4e?auto=format&fit=crop&w=1200&q=80"],
     "tags": ["green", "wellness"], "is_best_seller": True, "is_featured": True, "rating": 4.7, "review_count": 118, "faqs": _DEFAULT_FAQ},

    {"slug": "black-tea", "name": "Black Tea", "category": "Black Tea",
     "description": "Full-bodied loose-leaf black tea for a classic cup.",
     "long_description": "A robust black tea blend for the classic cup — bright, brisk and satisfying, milk-friendly or clean.",
     "benefits": ["Full-bodied", "Rich in antioxidants", "Milk-friendly"],
     "ingredients": ["Blended Black Tea Leaves"],
     "brewing_guide": "1 tsp per cup at 95°C. Steep 3-4 minutes.",
     "mrp": 249, "sale_price": 199, "stock": 140, "weight": "100g",
     "variants": [{"weight": "100g", "mrp": 249, "sale_price": 199, "stock": 140},
                  {"weight": "250g", "mrp": 549, "sale_price": 449, "stock": 100}],
     "images": ["https://images.unsplash.com/photo-1518881922778-bacb4debc3d7?auto=format&fit=crop&w=1200&q=80",
                "https://images.unsplash.com/photo-1594631252845-29fc4cc8cde9?auto=format&fit=crop&w=1200&q=80"],
     "tags": ["black"], "rating": 4.6, "review_count": 63, "faqs": _DEFAULT_FAQ},

    {"slug": "darjeeling-tea", "name": "Darjeeling Tea", "category": "Darjeeling Tea",
     "description": "First-flush Darjeeling — the champagne of teas.",
     "long_description": "A muscatel Darjeeling with delicate floral notes and a golden liquor. Elegance in a cup.",
     "benefits": ["Muscatel notes", "Delicate & floral", "Reserve grade"],
     "ingredients": ["First-Flush Darjeeling Whole Leaf"],
     "brewing_guide": "Water at 90°C. 1 tsp per cup. Steep 3 minutes. Best without milk.",
     "mrp": 449, "sale_price": 379, "stock": 80, "weight": "100g",
     "variants": [{"weight": "100g", "mrp": 449, "sale_price": 379, "stock": 80},
                  {"weight": "250g", "mrp": 999, "sale_price": 849, "stock": 50}],
     "images": ["https://images.unsplash.com/photo-1567922045116-2a00fae2ed03?auto=format&fit=crop&w=1200&q=80",
                "https://images.unsplash.com/photo-1594631252845-29fc4cc8cde9?auto=format&fit=crop&w=1200&q=80"],
     "tags": ["darjeeling", "premium"], "is_featured": True, "rating": 4.9, "review_count": 52, "faqs": _DEFAULT_FAQ},

    {"slug": "english-breakfast-tea", "name": "English Breakfast Tea", "category": "English Breakfast Tea",
     "description": "The classic morning blend — bold, brisk, milk-friendly.",
     "long_description": "A traditional English Breakfast blend of Assam, Ceylon and Kenyan black teas. Strong, brisk and perfect with milk.",
     "benefits": ["Bold & brisk", "Milk-friendly", "Morning energy"],
     "ingredients": ["Assam", "Ceylon", "Kenyan Black Tea"],
     "brewing_guide": "1 tsp per cup at 95°C. Steep 4 minutes. Add milk to taste.",
     "mrp": 329, "sale_price": 269, "stock": 110, "weight": "100g",
     "variants": [{"weight": "100g", "mrp": 329, "sale_price": 269, "stock": 110},
                  {"weight": "250g", "mrp": 699, "sale_price": 579, "stock": 80}],
     "images": ["https://images.unsplash.com/photo-1571934811356-5cc061b6821f?auto=format&fit=crop&w=1200&q=80",
                "https://images.unsplash.com/photo-1518881922778-bacb4debc3d7?auto=format&fit=crop&w=1200&q=80"],
     "tags": ["breakfast", "blend"], "rating": 4.7, "review_count": 71, "faqs": _DEFAULT_FAQ},

    {"slug": "earl-grey-tea", "name": "Earl Grey Tea", "category": "Earl Grey Tea",
     "description": "Classic black tea scented with natural bergamot oil.",
     "long_description": "A refined black tea blend scented with natural Italian bergamot oil. Citrus-bright, aromatic and beloved for a reason.",
     "benefits": ["Aromatic bergamot", "Elegant afternoon cup", "Antioxidant-rich"],
     "ingredients": ["Black Tea Blend", "Natural Bergamot Oil"],
     "brewing_guide": "1 tsp per cup at 95°C. Steep 3-4 minutes. Milk optional.",
     "mrp": 349, "sale_price": 289, "stock": 90, "weight": "100g",
     "variants": [{"weight": "100g", "mrp": 349, "sale_price": 289, "stock": 90},
                  {"weight": "250g", "mrp": 799, "sale_price": 649, "stock": 60}],
     "images": ["https://images.unsplash.com/photo-1547825407-2d060104b7f8?auto=format&fit=crop&w=1200&q=80",
                "https://images.unsplash.com/photo-1594631252845-29fc4cc8cde9?auto=format&fit=crop&w=1200&q=80"],
     "tags": ["earl grey", "bergamot"], "is_featured": True, "rating": 4.8, "review_count": 64, "faqs": _DEFAULT_FAQ},

    {"slug": "lemon-tea", "name": "Lemon Tea", "category": "Lemon Tea",
     "description": "Bright black tea infused with real dried lemon.",
     "long_description": "Sun-dried lemon peel blended with a light black tea. Zesty, refreshing, and perfect iced or hot.",
     "benefits": ["Vitamin C rich", "Refreshing", "Aids digestion"],
     "ingredients": ["Black Tea", "Dried Lemon Peel", "Natural Lemon Oil"],
     "brewing_guide": "1 tsp per cup at 95°C. Steep 3 minutes. Add honey. Serve hot or iced.",
     "mrp": 229, "sale_price": 179, "stock": 140, "weight": "100g",
     "variants": [{"weight": "100g", "mrp": 229, "sale_price": 179, "stock": 140},
                  {"weight": "250g", "mrp": 499, "sale_price": 399, "stock": 100}],
     "images": ["https://images.unsplash.com/photo-1556679343-c1c1c9308e4e?auto=format&fit=crop&w=1200&q=80",
                "https://images.unsplash.com/photo-1571934811356-5cc061b6821f?auto=format&fit=crop&w=1200&q=80"],
     "tags": ["lemon", "wellness"], "rating": 4.6, "review_count": 49, "faqs": _DEFAULT_FAQ},

    {"slug": "tulsi-tea", "name": "Tulsi Tea", "category": "Tulsi Tea",
     "description": "Holy basil (tulsi) blended with premium Indian tea.",
     "long_description": "A wellness blend of hand-picked tulsi leaves and a light black tea base. Calming, adaptogenic, ayurvedic.",
     "benefits": ["Adaptogenic tulsi", "Stress relief", "Immunity support"],
     "ingredients": ["Assam Black Tea", "Rama Tulsi", "Krishna Tulsi", "Vana Tulsi"],
     "brewing_guide": "1 tsp per cup at 90°C. Steep 4-5 minutes. Honey optional.",
     "mrp": 279, "sale_price": 219, "stock": 100, "weight": "100g",
     "variants": [{"weight": "100g", "mrp": 279, "sale_price": 219, "stock": 100},
                  {"weight": "250g", "mrp": 599, "sale_price": 479, "stock": 70}],
     "images": ["https://images.unsplash.com/photo-1596400930041-2c07f4ccdb5e?auto=format&fit=crop&w=1200&q=80",
                "https://images.unsplash.com/photo-1627435601361-ec25f5b1d0e5?auto=format&fit=crop&w=1200&q=80"],
     "tags": ["tulsi", "wellness", "ayurveda"], "rating": 4.7, "review_count": 55, "faqs": _DEFAULT_FAQ},

    {"slug": "herbal-tea", "name": "Herbal Tea", "category": "Herbal Tea",
     "description": "Caffeine-free botanical blend for calm rituals.",
     "long_description": "A gentle, caffeine-free blend of chamomile, peppermint, lemongrass and ginger. Perfect after a long day.",
     "benefits": ["Caffeine-free", "Calming", "Digestive support"],
     "ingredients": ["Chamomile", "Peppermint", "Lemongrass", "Ginger"],
     "brewing_guide": "Water at 95°C. 1 tsp per cup. Steep 5-7 minutes.",
     "mrp": 299, "sale_price": 249, "stock": 110, "weight": "100g",
     "variants": [{"weight": "100g", "mrp": 299, "sale_price": 249, "stock": 110},
                  {"weight": "250g", "mrp": 649, "sale_price": 549, "stock": 80}],
     "images": ["https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=1200&q=80",
                "https://images.unsplash.com/photo-1627435601361-ec25f5b1d0e5?auto=format&fit=crop&w=1200&q=80"],
     "tags": ["herbal", "caffeine-free"], "rating": 4.7, "review_count": 42, "faqs": _DEFAULT_FAQ},

    {"slug": "kashmiri-kahwa", "name": "Kashmiri Kahwa", "category": "Kashmiri Kahwa",
     "description": "Saffron, almond and green tea — an heirloom recipe.",
     "long_description": "The traditional Kashmiri Kahwa — green tea with saffron, sliced almonds, cardamom and cinnamon. Aromatic, warming and elegant.",
     "benefits": ["Traditional recipe", "Rich in antioxidants", "Warming winter tea"],
     "ingredients": ["Green Tea", "Saffron", "Almond Slivers", "Cardamom", "Cinnamon"],
     "brewing_guide": "Simmer with water 5 minutes. Add saffron & honey. Serve warm.",
     "mrp": 449, "sale_price": 369, "stock": 80, "weight": "100g",
     "variants": [{"weight": "100g", "mrp": 449, "sale_price": 369, "stock": 80},
                  {"weight": "250g", "mrp": 999, "sale_price": 849, "stock": 50}],
     "images": ["https://images.unsplash.com/photo-1587049016823-c90f1c3d0b0d?auto=format&fit=crop&w=1200&q=80",
                "https://images.unsplash.com/photo-1567922045116-2a00fae2ed03?auto=format&fit=crop&w=1200&q=80"],
     "tags": ["kahwa", "kashmiri", "saffron"], "is_featured": True, "rating": 4.9, "review_count": 38, "faqs": _DEFAULT_FAQ},

    {"slug": "chamomile-tea", "name": "Chamomile Tea", "category": "Chamomile Tea",
     "description": "Pure Egyptian chamomile — soothing evenings.",
     "long_description": "Whole chamomile flowers, sun-dried and lightly aromatic. Naturally caffeine-free — perfect for winding down.",
     "benefits": ["Caffeine-free", "Aids sleep", "Calming"],
     "ingredients": ["100% Chamomile Flowers"],
     "brewing_guide": "1 tsp per cup at 95°C. Steep 5-6 minutes. Honey optional.",
     "mrp": 329, "sale_price": 269, "stock": 90, "weight": "100g",
     "variants": [{"weight": "100g", "mrp": 329, "sale_price": 269, "stock": 90},
                  {"weight": "250g", "mrp": 749, "sale_price": 619, "stock": 60}],
     "images": ["https://images.unsplash.com/photo-1563911892437-1feda0179e1b?auto=format&fit=crop&w=1200&q=80",
                "https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=1200&q=80"],
     "tags": ["chamomile", "sleep", "wellness"], "rating": 4.8, "review_count": 61, "faqs": _DEFAULT_FAQ},

    {"slug": "hibiscus-tea", "name": "Hibiscus Tea", "category": "Hibiscus Tea",
     "description": "Bright ruby hibiscus — tart, refreshing, antioxidant-rich.",
     "long_description": "Dried hibiscus petals steep into a stunning ruby cup. Tart, refreshing and rich in Vitamin C. Delightful hot or iced.",
     "benefits": ["Rich in Vitamin C", "Heart-friendly", "Caffeine-free"],
     "ingredients": ["100% Dried Hibiscus Petals"],
     "brewing_guide": "1 tsp per cup at 95°C. Steep 5 minutes. Sweeten to taste. Iced with mint is divine.",
     "mrp": 299, "sale_price": 239, "stock": 100, "weight": "100g",
     "variants": [{"weight": "100g", "mrp": 299, "sale_price": 239, "stock": 100},
                  {"weight": "250g", "mrp": 649, "sale_price": 529, "stock": 70}],
     "images": ["https://images.unsplash.com/photo-1608940744551-fdbc0d3f5f1e?auto=format&fit=crop&w=1200&q=80",
                "https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=1200&q=80"],
     "tags": ["hibiscus", "wellness", "caffeine-free"], "rating": 4.7, "review_count": 44, "faqs": _DEFAULT_FAQ},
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

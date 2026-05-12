"""
数据模型定义
"""
from dataclasses import dataclass, field, asdict
from typing import Optional, List
from datetime import datetime
import hashlib


@dataclass
class Product:
    """商品数据模型"""
    name: str
    price: float
    sales: int
    rating: float
    shop_name: str
    shop_rating: float
    platform: str
    url: str
    product_id: str = ""
    image_url: str = ""
    location: str = ""
    collect_time: str = field(default_factory=lambda: datetime.now().strftime("%Y-%m-%d %H:%M:%S"))
    
    def __post_init__(self):
        if not self.product_id:
            self.product_id = self._generate_id()
    
    def _generate_id(self) -> str:
        unique_str = f"{self.platform}_{self.name}_{self.shop_name}"
        return hashlib.md5(unique_str.encode()).hexdigest()[:12]
    
    def to_dict(self) -> dict:
        return asdict(self)
    
    @property
    def platform_name(self) -> str:
        from config import PLATFORMS
        return PLATFORMS.get(self.platform, {}).get('name', self.platform)
    
    @property
    def sales_display(self) -> str:
        if self.sales >= 10000:
            return f"{self.sales / 10000:.1f}万"
        return str(self.sales)


@dataclass
class SearchResult:
    """搜索结果"""
    keyword: str
    products: List[Product]
    total_count: int
    platforms: List[str]
    search_time: str = field(default_factory=lambda: datetime.now().strftime("%Y-%m-%d %H:%M:%S"))
    
    def to_dict(self) -> dict:
        return {
            'keyword': self.keyword,
            'products': [p.to_dict() for p in self.products],
            'total_count': self.total_count,
            'platforms': self.platforms,
            'search_time': self.search_time
        }


@dataclass
class ComparisonResult:
    """商品对比结果"""
    products: List[Product]
    best_price: Optional[Product] = None
    best_sales: Optional[Product] = None
    best_rating: Optional[Product] = None
    best_value: Optional[Product] = None
    price_range: tuple = (0, 0)
    avg_price: float = 0.0
    avg_rating: float = 0.0
    
    def calculate_stats(self):
        if not self.products:
            return
        
        prices = [p.price for p in self.products]
        ratings = [p.rating for p in self.products]
        
        self.price_range = (min(prices), max(prices))
        self.avg_price = sum(prices) / len(prices)
        self.avg_rating = sum(ratings) / len(ratings)
        
        self.best_price = min(self.products, key=lambda x: x.price)
        self.best_sales = max(self.products, key=lambda x: x.sales)
        self.best_rating = max(self.products, key=lambda x: x.rating)
    
    def to_dict(self) -> dict:
        return {
            'products': [p.to_dict() for p in self.products],
            'best_price': self.best_price.to_dict() if self.best_price else None,
            'best_sales': self.best_sales.to_dict() if self.best_sales else None,
            'best_rating': self.best_rating.to_dict() if self.best_rating else None,
            'best_value': self.best_value.to_dict() if self.best_value else None,
            'price_range': self.price_range,
            'avg_price': self.avg_price,
            'avg_rating': self.avg_rating
        }

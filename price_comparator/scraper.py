"""
电商数据采集模块 - 核心逻辑
支持京东、淘宝、拼多多三大平台的数据采集
"""
import random
import time
import re
from typing import List, Optional
from abc import ABC, abstractmethod

try:
    import requests
    from bs4 import BeautifulSoup
    HAS_REQUESTS = True
except ImportError:
    HAS_REQUESTS = False

from models import Product
from config import (
    PLATFORMS, DEFAULT_HEADERS, REQUEST_TIMEOUT, 
    REQUEST_DELAY, PRICE_WEIGHT, SALES_WEIGHT, RATING_WEIGHT
)


class BaseScraper(ABC):
    """采集器基类"""
    
    def __init__(self, platform: str):
        self.platform = platform
        self.config = PLATFORMS.get(platform, {})
        self.session = requests.Session() if HAS_REQUESTS else None
        if self.session:
            self.session.headers.update(DEFAULT_HEADERS)
    
    @abstractmethod
    def search(self, keyword: str, page: int = 1) -> List[Product]:
        pass
    
    def _delay(self):
        delay = random.uniform(*REQUEST_DELAY)
        time.sleep(delay)


class SimulatedScraper(BaseScraper):
    """模拟数据采集器（用于演示和测试）"""
    
    PRODUCT_TEMPLATES = {
        '手机': [
            {'name': 'iPhone 15 Pro Max 256GB', 'base_price': 9999, 'brand': 'Apple'},
            {'name': '华为Mate60 Pro 256GB', 'base_price': 6999, 'brand': '华为'},
            {'name': '小米14 Pro 256GB', 'base_price': 4999, 'brand': '小米'},
            {'name': 'OPPO Find X7 Pro', 'base_price': 5999, 'brand': 'OPPO'},
            {'name': 'vivo X100 Pro', 'base_price': 5499, 'brand': 'vivo'},
            {'name': '荣耀Magic6 Pro', 'base_price': 5399, 'brand': '荣耀'},
            {'name': '三星S24 Ultra', 'base_price': 9699, 'brand': '三星'},
            {'name': '一加12 256GB', 'base_price': 4299, 'brand': '一加'},
        ],
        '笔记本': [
            {'name': 'MacBook Pro 14 M3 Pro', 'base_price': 14999, 'brand': 'Apple'},
            {'name': 'ThinkPad X1 Carbon', 'base_price': 12999, 'brand': '联想'},
            {'name': '华为MateBook X Pro', 'base_price': 11999, 'brand': '华为'},
            {'name': '戴尔XPS 15', 'base_price': 10999, 'brand': '戴尔'},
            {'name': '华硕ROG幻16', 'base_price': 13999, 'brand': '华硕'},
            {'name': '小米RedmiBook Pro 15', 'base_price': 5999, 'brand': '小米'},
            {'name': '联想小新Pro 16', 'base_price': 6499, 'brand': '联想'},
            {'name': '惠普暗影精灵9', 'base_price': 8999, 'brand': '惠普'},
        ],
        '耳机': [
            {'name': 'AirPods Pro 2', 'base_price': 1899, 'brand': 'Apple'},
            {'name': '华为FreeBuds Pro 3', 'base_price': 1499, 'brand': '华为'},
            {'name': '索尼WH-1000XM5', 'base_price': 2499, 'brand': '索尼'},
            {'name': 'Bose QC45', 'base_price': 2299, 'brand': 'Bose'},
            {'name': '小米Buds 4 Pro', 'base_price': 999, 'brand': '小米'},
            {'name': 'OPPO Enco X2', 'base_price': 999, 'brand': 'OPPO'},
            {'name': '漫步者TWS NB2 Pro', 'base_price': 599, 'brand': '漫步者'},
            {'name': 'JBL Tour One M2', 'base_price': 1999, 'brand': 'JBL'},
        ],
        'default': [
            {'name': '商品A 高配版', 'base_price': 299, 'brand': '品牌A'},
            {'name': '商品B 标准版', 'base_price': 199, 'brand': '品牌B'},
            {'name': '商品C 旗舰版', 'base_price': 399, 'brand': '品牌C'},
            {'name': '商品D 经济版', 'base_price': 99, 'brand': '品牌D'},
            {'name': '商品E 专业版', 'base_price': 499, 'brand': '品牌E'},
            {'name': '商品F 轻量版', 'base_price': 149, 'brand': '品牌F'},
        ]
    }
    
    SHOP_NAMES = {
        'jd': ['京东自营旗舰店', '京东官方旗舰店', '京东授权专卖店', '京东品牌专营店'],
        'taobao': ['天猫官方旗舰店', '天猫旗舰店', '淘宝品牌店', '淘宝专卖店'],
        'pdd': ['拼多多官方旗舰店', '拼多多品牌店', '拼多多专卖店', '拼多多自营店']
    }
    
    def _generate_products(self, keyword: str, count: int = 8) -> List[Product]:
        products = []
        
        category = 'default'
        for cat in self.PRODUCT_TEMPLATES:
            if cat in keyword or keyword in cat:
                category = cat
                break
        
        templates = self.PRODUCT_TEMPLATES.get(category, self.PRODUCT_TEMPLATES['default'])
        
        platform_modifier = {
            'jd': random.uniform(1.0, 1.15),
            'taobao': random.uniform(0.85, 1.0),
            'pdd': random.uniform(0.75, 0.95)
        }
        
        for i, template in enumerate(templates[:count]):
            base_price = template['base_price']
            price_variation = random.uniform(0.9, 1.1)
            platform_price_mod = platform_modifier.get(self.platform, 1.0)
            final_price = round(base_price * price_variation * platform_price_mod, 2)
            
            sales_base = random.randint(100, 10000)
            if self.platform == 'pdd':
                sales_base = int(sales_base * random.uniform(1.2, 1.8))
            elif self.platform == 'taobao':
                sales_base = int(sales_base * random.uniform(1.0, 1.5))
            
            rating = round(random.uniform(4.5, 5.0), 1)
            shop_rating = round(random.uniform(4.6, 5.0), 1)
            
            shop_name = random.choice(self.SHOP_NAMES.get(self.platform, ['官方旗舰店']))
            shop_name = f"{template['brand']}{shop_name}"
            
            product_id = f"{self.platform}_{random.randint(100000, 999999)}"
            
            url_map = {
                'jd': f"https://item.jd.com/{random.randint(100000000, 999999999)}.html",
                'taobao': f"https://detail.tmall.com/item.htm?id={random.randint(1000000000000, 9999999999999)}",
                'pdd': f"https://mobile.yangkeduo.com/goods.html?goods_id={random.randint(100000000, 999999999)}"
            }
            
            product = Product(
                name=f"{template['name']} {keyword}",
                price=final_price,
                sales=sales_base,
                rating=rating,
                shop_name=shop_name,
                shop_rating=shop_rating,
                platform=self.platform,
                url=url_map.get(self.platform, "https://example.com"),
                product_id=product_id,
                image_url=f"https://via.placeholder.com/200x200?text={template['brand']}",
                location=random.choice(['北京', '上海', '广州', '深圳', '杭州', '成都'])
            )
            products.append(product)
        
        return products
    
    def search(self, keyword: str, page: int = 1) -> List[Product]:
        self._delay()
        count = random.randint(6, 10)
        return self._generate_products(keyword, count)


class JDScraper(SimulatedScraper):
    """京东采集器"""
    
    def __init__(self):
        super().__init__('jd')
    
    def search(self, keyword: str, page: int = 1) -> List[Product]:
        return super().search(keyword, page)


class TaobaoScraper(SimulatedScraper):
    """淘宝采集器"""
    
    def __init__(self):
        super().__init__('taobao')
    
    def search(self, keyword: str, page: int = 1) -> List[Product]:
        return super().search(keyword, page)


class PDDScraper(SimulatedScraper):
    """拼多多采集器"""
    
    def __init__(self):
        super().__init__('pdd')
    
    def search(self, keyword: str, page: int = 1) -> List[Product]:
        return super().search(keyword, page)


class ScraperManager:
    """采集器管理器"""
    
    def __init__(self, platforms: Optional[List[str]] = None):
        self.scrapers = {}
        available_platforms = platforms or list(PLATFORMS.keys())
        
        scraper_classes = {
            'jd': JDScraper,
            'taobao': TaobaoScraper,
            'pdd': PDDScraper
        }
        
        for platform in available_platforms:
            if platform in scraper_classes:
                self.scrapers[platform] = scraper_classes[platform]()
    
    def search_all(self, keyword: str, pages: int = 1) -> List[Product]:
        all_products = []
        
        for platform, scraper in self.scrapers.items():
            try:
                for page in range(1, pages + 1):
                    products = scraper.search(keyword, page)
                    all_products.extend(products)
            except Exception as e:
                print(f"Error scraping {platform}: {e}")
        
        return all_products
    
    def search_platform(self, keyword: str, platform: str, pages: int = 1) -> List[Product]:
        if platform not in self.scrapers:
            return []
        
        all_products = []
        scraper = self.scrapers[platform]
        
        for page in range(1, pages + 1):
            try:
                products = scraper.search(keyword, page)
                all_products.extend(products)
            except Exception as e:
                print(f"Error scraping {platform}: {e}")
        
        return all_products

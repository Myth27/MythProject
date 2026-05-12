"""
数据处理模块 - 数据清洗、去重、排序
"""
from typing import List, Dict, Any, Optional
from collections import defaultdict
import re
from datetime import datetime

from models import Product, SearchResult, ComparisonResult
from config import PRICE_WEIGHT, SALES_WEIGHT, RATING_WEIGHT, EXCELLENT_THRESHOLD, GOOD_THRESHOLD


class DataProcessor:
    """数据处理器"""
    
    def __init__(self):
        self.min_price = 0
        self.max_price = float('inf')
        self.min_rating = 0
        self.min_sales = 0
    
    def clean_data(self, products: List[Product]) -> List[Product]:
        """清洗数据"""
        cleaned = []
        
        for product in products:
            if not self._validate_product(product):
                continue
            
            product.name = self._clean_name(product.name)
            product.shop_name = self._clean_shop_name(product.shop_name)
            
            cleaned.append(product)
        
        return cleaned
    
    def _validate_product(self, product: Product) -> bool:
        """验证商品数据有效性"""
        if not product.name or len(product.name.strip()) < 2:
            return False
        if product.price <= 0:
            return False
        if product.price < self.min_price or product.price > self.max_price:
            return False
        if product.rating < self.min_rating:
            return False
        if product.sales < self.min_sales:
            return False
        return True
    
    def _clean_name(self, name: str) -> str:
        """清洗商品名称"""
        name = re.sub(r'<[^>]+>', '', name)
        name = re.sub(r'\s+', ' ', name)
        name = name.strip()
        name = name[:100]
        return name
    
    def _clean_shop_name(self, shop_name: str) -> str:
        """清洗店铺名称"""
        shop_name = re.sub(r'<[^>]+>', '', shop_name)
        shop_name = shop_name.strip()
        return shop_name
    
    def deduplicate(self, products: List[Product]) -> List[Product]:
        """去重"""
        seen = set()
        unique_products = []
        
        for product in products:
            key = (product.platform, product.name, product.shop_name)
            
            if key not in seen:
                seen.add(key)
                unique_products.append(product)
            else:
                for i, existing in enumerate(unique_products):
                    existing_key = (existing.platform, existing.name, existing.shop_name)
                    if existing_key == key:
                        if product.sales > existing.sales:
                            unique_products[i] = product
                        break
        
        return unique_products
    
    def sort_by_price(self, products: List[Product], ascending: bool = True) -> List[Product]:
        """按价格排序"""
        return sorted(products, key=lambda x: x.price, reverse=not ascending)
    
    def sort_by_sales(self, products: List[Product], descending: bool = True) -> List[Product]:
        """按销量排序"""
        return sorted(products, key=lambda x: x.sales, reverse=descending)
    
    def sort_by_rating(self, products: List[Product], descending: bool = True) -> List[Product]:
        """按评分排序"""
        return sorted(products, key=lambda x: x.rating, reverse=descending)
    
    def sort_by_value(self, products: List[Product]) -> List[Product]:
        """按性价比排序"""
        if not products:
            return products
        
        max_sales = max(p.sales for p in products) or 1
        min_price = min(p.price for p in products) or 1
        max_rating = max(p.rating for p in products) or 1
        
        def value_score(p: Product) -> float:
            normalized_sales = p.sales / max_sales
            normalized_price = min_price / p.price
            normalized_rating = p.rating / max_rating
            
            return (SALES_WEIGHT * normalized_sales + 
                    PRICE_WEIGHT * normalized_price + 
                    RATING_WEIGHT * normalized_rating)
        
        return sorted(products, key=value_score, reverse=True)
    
    def filter_by_platform(self, products: List[Product], platforms: List[str]) -> List[Product]:
        """按平台筛选"""
        return [p for p in products if p.platform in platforms]
    
    def filter_by_price_range(self, products: List[Product], min_price: float, max_price: float) -> List[Product]:
        """按价格区间筛选"""
        return [p for p in products if min_price <= p.price <= max_price]
    
    def group_by_platform(self, products: List[Product]) -> Dict[str, List[Product]]:
        """按平台分组"""
        groups = defaultdict(list)
        for product in products:
            groups[product.platform].append(product)
        return dict(groups)
    
    def process(self, products: List[Product], 
                sort_by: str = 'price',
                ascending: bool = True) -> List[Product]:
        """完整处理流程"""
        processed = self.clean_data(products)
        processed = self.deduplicate(processed)
        
        sort_methods = {
            'price': lambda: self.sort_by_price(processed, ascending),
            'sales': lambda: self.sort_by_sales(processed, ascending),
            'rating': lambda: self.sort_by_rating(processed, ascending),
            'value': lambda: self.sort_by_value(processed)
        }
        
        if sort_by in sort_methods:
            processed = sort_methods[sort_by]()
        
        return processed


class DataAnalyzer:
    """数据分析器"""
    
    def __init__(self, processor: Optional[DataProcessor] = None):
        self.processor = processor or DataProcessor()
    
    def compare_products(self, products: List[Product]) -> ComparisonResult:
        """商品对比分析"""
        if not products:
            return ComparisonResult(products=[])
        
        result = ComparisonResult(products=products)
        result.calculate_stats()
        
        sorted_by_value = self.processor.sort_by_value(products)
        if sorted_by_value:
            result.best_value = sorted_by_value[0]
        
        return result
    
    def calculate_price_trend(self, products: List[Product]) -> Dict[str, Any]:
        """计算价格趋势"""
        if not products:
            return {'trend': 'stable', 'data': []}
        
        platform_stats = defaultdict(lambda: {'prices': [], 'count': 0})
        
        for product in products:
            platform_stats[product.platform]['prices'].append(product.price)
            platform_stats[product.platform]['count'] += 1
        
        trend_data = []
        for platform, stats in platform_stats.items():
            avg_price = sum(stats['prices']) / len(stats['prices'])
            min_price = min(stats['prices'])
            max_price = max(stats['prices'])
            
            trend_data.append({
                'platform': platform,
                'platform_name': PLATFORMS.get(platform, {}).get('name', platform),
                'avg_price': round(avg_price, 2),
                'min_price': min_price,
                'max_price': max_price,
                'count': stats['count'],
                'color': PLATFORMS.get(platform, {}).get('color', '#666666')
            })
        
        return {
            'trend': 'analyzed',
            'data': trend_data,
            'overall_avg': round(sum(p.price for p in products) / len(products), 2),
            'overall_min': min(p.price for p in products),
            'overall_max': max(p.price for p in products)
        }
    
    def recommend_best_value(self, products: List[Product], top_n: int = 5) -> List[Dict[str, Any]]:
        """性价比推荐"""
        if not products:
            return []
        
        sorted_products = self.processor.sort_by_value(products)
        recommendations = []
        
        max_sales = max(p.sales for p in products) or 1
        min_price = min(p.price for p in products) or 1
        max_rating = max(p.rating for p in products) or 1
        
        for i, product in enumerate(sorted_products[:top_n]):
            normalized_sales = product.sales / max_sales
            normalized_price = min_price / product.price
            normalized_rating = product.rating / max_rating
            
            value_score = (SALES_WEIGHT * normalized_sales + 
                          PRICE_WEIGHT * normalized_price + 
                          RATING_WEIGHT * normalized_rating)
            
            if value_score >= EXCELLENT_THRESHOLD:
                recommendation_level = 'excellent'
                recommendation_label = '强烈推荐'
            elif value_score >= GOOD_THRESHOLD:
                recommendation_level = 'good'
                recommendation_label = '推荐购买'
            else:
                recommendation_level = 'normal'
                recommendation_label = '可以考虑'
            
            recommendations.append({
                'rank': i + 1,
                'product': product.to_dict(),
                'value_score': round(value_score, 3),
                'recommendation_level': recommendation_level,
                'recommendation_label': recommendation_label,
                'price_advantage': round((1 - product.price / max(p.price for p in products)) * 100, 1),
                'sales_level': round(normalized_sales * 100, 1),
                'rating_level': round(normalized_rating * 100, 1)
            })
        
        return recommendations
    
    def generate_summary(self, products: List[Product]) -> Dict[str, Any]:
        """生成数据摘要"""
        if not products:
            return {'total': 0, 'message': '没有找到商品数据'}
        
        platform_counts = defaultdict(int)
        for p in products:
            platform_counts[p.platform] += 1
        
        prices = [p.price for p in products]
        sales = [p.sales for p in products]
        ratings = [p.rating for p in products]
        
        return {
            'total': len(products),
            'platforms': dict(platform_counts),
            'price_stats': {
                'min': min(prices),
                'max': max(prices),
                'avg': round(sum(prices) / len(prices), 2),
                'median': round(sorted(prices)[len(prices) // 2], 2)
            },
            'sales_stats': {
                'min': min(sales),
                'max': max(sales),
                'avg': round(sum(sales) / len(sales))
            },
            'rating_stats': {
                'min': min(ratings),
                'max': max(ratings),
                'avg': round(sum(ratings) / len(ratings), 2)
            }
        }

from config import PLATFORMS

"""
数据可视化模块 - 价格趋势图表和对比图表
"""
from typing import List, Dict, Any, Optional
import os
from io import BytesIO
import base64

try:
    import matplotlib
    matplotlib.use('Agg')
    import matplotlib.pyplot as plt
    import matplotlib.font_manager as fm
    import numpy as np
    HAS_MATPLOTLIB = True
    
    plt.rcParams['font.sans-serif'] = ['SimHei', 'DejaVu Sans', 'Arial Unicode MS', 'sans-serif']
    plt.rcParams['axes.unicode_minus'] = False
except ImportError:
    HAS_MATPLOTLIB = False

from models import Product
from config import PLATFORMS


class Visualizer:
    """数据可视化器"""
    
    def __init__(self, output_dir: str = 'output'):
        self.output_dir = output_dir
        if HAS_MATPLOTLIB:
            os.makedirs(output_dir, exist_ok=True)
    
    def plot_price_comparison(self, products: List[Product], 
                              save_path: Optional[str] = None) -> Optional[str]:
        """绘制价格对比柱状图"""
        if not HAS_MATPLOTLIB or not products:
            return None
        
        fig, ax = plt.subplots(figsize=(12, 6))
        
        platform_data = {}
        for p in products:
            if p.platform not in platform_data:
                platform_data[p.platform] = []
            platform_data[p.platform].append(p.price)
        
        platforms = list(platform_data.keys())
        avg_prices = [sum(platform_data[p]) / len(platform_data[p]) for p in platforms]
        colors = [PLATFORMS.get(p, {}).get('color', '#666666') for p in platforms]
        
        x = np.arange(len(platforms))
        bars = ax.bar(x, avg_prices, color=colors, alpha=0.8, edgecolor='white', linewidth=2)
        
        ax.set_xlabel('Platform', fontsize=12)
        ax.set_ylabel('Average Price (Yuan)', fontsize=12)
        ax.set_title('Price Comparison by Platform', fontsize=14, fontweight='bold')
        ax.set_xticks(x)
        ax.set_xticklabels([PLATFORMS.get(p, {}).get('name', p) for p in platforms], fontsize=10)
        
        for bar, price in zip(bars, avg_prices):
            ax.text(bar.get_x() + bar.get_width()/2, bar.get_height() + 5,
                   f'¥{price:.0f}', ha='center', va='bottom', fontsize=10)
        
        ax.spines['top'].set_visible(False)
        ax.spines['right'].set_visible(False)
        ax.grid(axis='y', alpha=0.3)
        
        plt.tight_layout()
        
        return self._save_or_return(fig, save_path, 'price_comparison.png')
    
    def plot_price_distribution(self, products: List[Product],
                                save_path: Optional[str] = None) -> Optional[str]:
        """绘制价格分布图"""
        if not HAS_MATPLOTLIB or not products:
            return None
        
        fig, ax = plt.subplots(figsize=(10, 6))
        
        prices = [p.price for p in products]
        
        ax.hist(prices, bins=20, color='#4A90D9', alpha=0.7, edgecolor='white', linewidth=1)
        
        avg_price = sum(prices) / len(prices)
        ax.axvline(avg_price, color='#E74C3C', linestyle='--', linewidth=2, label=f'Average: ¥{avg_price:.0f}')
        
        ax.set_xlabel('Price (Yuan)', fontsize=12)
        ax.set_ylabel('Product Count', fontsize=12)
        ax.set_title('Price Distribution', fontsize=14, fontweight='bold')
        ax.legend()
        
        ax.spines['top'].set_visible(False)
        ax.spines['right'].set_visible(False)
        ax.grid(axis='y', alpha=0.3)
        
        plt.tight_layout()
        
        return self._save_or_return(fig, save_path, 'price_distribution.png')
    
    def plot_platform_comparison(self, products: List[Product],
                                 save_path: Optional[str] = None) -> Optional[str]:
        """绘制平台综合对比图"""
        if not HAS_MATPLOTLIB or not products:
            return None
        
        platform_stats = {}
        for p in products:
            if p.platform not in platform_stats:
                platform_stats[p.platform] = {'prices': [], 'sales': [], 'ratings': []}
            platform_stats[p.platform]['prices'].append(p.price)
            platform_stats[p.platform]['sales'].append(p.sales)
            platform_stats[p.platform]['ratings'].append(p.rating)
        
        platforms = list(platform_stats.keys())
        if not platforms:
            return None
        
        fig, axes = plt.subplots(1, 3, figsize=(15, 5))
        
        avg_prices = [sum(platform_stats[p]['prices']) / len(platform_stats[p]['prices']) for p in platforms]
        colors = [PLATFORMS.get(p, {}).get('color', '#666666') for p in platforms]
        platform_names = [PLATFORMS.get(p, {}).get('name', p) for p in platforms]
        
        x = np.arange(len(platforms))
        
        bars1 = axes[0].bar(x, avg_prices, color=colors, alpha=0.8)
        axes[0].set_title('Average Price', fontweight='bold')
        axes[0].set_xticks(x)
        axes[0].set_xticklabels(platform_names)
        for bar, val in zip(bars1, avg_prices):
            axes[0].text(bar.get_x() + bar.get_width()/2, bar.get_height(), 
                        f'¥{val:.0f}', ha='center', va='bottom', fontsize=9)
        
        avg_sales = [sum(platform_stats[p]['sales']) / len(platform_stats[p]['sales']) / 1000 for p in platforms]
        bars2 = axes[1].bar(x, avg_sales, color=colors, alpha=0.8)
        axes[1].set_title('Average Sales (K)', fontweight='bold')
        axes[1].set_xticks(x)
        axes[1].set_xticklabels(platform_names)
        for bar, val in zip(bars2, avg_sales):
            axes[1].text(bar.get_x() + bar.get_width()/2, bar.get_height(),
                        f'{val:.1f}K', ha='center', va='bottom', fontsize=9)
        
        avg_ratings = [sum(platform_stats[p]['ratings']) / len(platform_stats[p]['ratings']) for p in platforms]
        bars3 = axes[2].bar(x, avg_ratings, color=colors, alpha=0.8)
        axes[2].set_title('Average Rating', fontweight='bold')
        axes[2].set_xticks(x)
        axes[2].set_xticklabels(platform_names)
        axes[2].set_ylim(4.0, 5.1)
        for bar, val in zip(bars3, avg_ratings):
            axes[2].text(bar.get_x() + bar.get_width()/2, bar.get_height(),
                        f'{val:.1f}', ha='center', va='bottom', fontsize=9)
        
        for ax in axes:
            ax.spines['top'].set_visible(False)
            ax.spines['right'].set_visible(False)
            ax.grid(axis='y', alpha=0.3)
        
        plt.tight_layout()
        
        return self._save_or_return(fig, save_path, 'platform_comparison.png')
    
    def plot_price_range(self, products: List[Product],
                        save_path: Optional[str] = None) -> Optional[str]:
        """绘制价格范围图"""
        if not HAS_MATPLOTLIB or not products:
            return None
        
        platform_data = {}
        for p in products:
            if p.platform not in platform_data:
                platform_data[p.platform] = []
            platform_data[p.platform].append(p.price)
        
        platforms = list(platform_data.keys())
        if not platforms:
            return None
        
        fig, ax = plt.subplots(figsize=(10, 6))
        
        platform_names = [PLATFORMS.get(p, {}).get('name', p) for p in platforms]
        colors = [PLATFORMS.get(p, {}).get('color', '#666666') for p in platforms]
        
        min_prices = [min(platform_data[p]) for p in platforms]
        max_prices = [max(platform_data[p]) for p in platforms]
        avg_prices = [sum(platform_data[p]) / len(platform_data[p]) for p in platforms]
        
        y_pos = np.arange(len(platforms))
        
        for i, (platform, color) in enumerate(zip(platforms, colors)):
            ax.hlines(y=i, xmin=min_prices[i], xmax=max_prices[i], 
                     color=color, linewidth=8, alpha=0.6)
            ax.scatter([avg_prices[i]], [i], color=color, s=100, zorder=5, marker='D')
            ax.scatter([min_prices[i]], [i], color=color, s=60, zorder=5, marker='|')
            ax.scatter([max_prices[i]], [i], color=color, s=60, zorder=5, marker='|')
        
        ax.set_yticks(y_pos)
        ax.set_yticklabels(platform_names)
        ax.set_xlabel('Price (Yuan)', fontsize=12)
        ax.set_title('Price Range by Platform', fontsize=14, fontweight='bold')
        
        ax.spines['top'].set_visible(False)
        ax.spines['right'].set_visible(False)
        ax.grid(axis='x', alpha=0.3)
        
        plt.tight_layout()
        
        return self._save_or_return(fig, save_path, 'price_range.png')
    
    def generate_all_charts(self, products: List[Product], 
                           output_dir: Optional[str] = None) -> Dict[str, str]:
        """生成所有图表"""
        if output_dir:
            self.output_dir = output_dir
            os.makedirs(output_dir, exist_ok=True)
        
        charts = {}
        
        charts['price_comparison'] = self.plot_price_comparison(products)
        charts['price_distribution'] = self.plot_price_distribution(products)
        charts['platform_comparison'] = self.plot_platform_comparison(products)
        charts['price_range'] = self.plot_price_range(products)
        
        return {k: v for k, v in charts.items() if v is not None}
    
    def _save_or_return(self, fig, save_path: Optional[str], default_name: str) -> str:
        """保存或返回图表"""
        if save_path is None:
            save_path = os.path.join(self.output_dir, default_name)
        
        fig.savefig(save_path, dpi=150, bbox_inches='tight', facecolor='white')
        plt.close(fig)
        
        return save_path
    
    def generate_chart_base64(self, products: List[Product], chart_type: str = 'price_comparison') -> Optional[str]:
        """生成图表的base64编码（用于Web显示）"""
        if not HAS_MATPLOTLIB or not products:
            return None
        
        buffer = BytesIO()
        
        if chart_type == 'price_comparison':
            fig, _ = plt.subplots(figsize=(10, 5))
            self._draw_price_comparison(fig, products)
        elif chart_type == 'platform_comparison':
            fig, _ = plt.subplots(figsize=(12, 4))
            self._draw_platform_comparison(fig, products)
        else:
            return None
        
        fig.savefig(buffer, format='png', dpi=100, bbox_inches='tight', facecolor='white')
        plt.close(fig)
        
        buffer.seek(0)
        return base64.b64encode(buffer.read()).decode()
    
    def _draw_price_comparison(self, fig, products: List[Product]):
        """绘制价格对比图"""
        ax = fig.axes[0]
        
        platform_data = {}
        for p in products:
            if p.platform not in platform_data:
                platform_data[p.platform] = []
            platform_data[p.platform].append(p.price)
        
        platforms = list(platform_data.keys())
        avg_prices = [sum(platform_data[p]) / len(platform_data[p]) for p in platforms]
        colors = [PLATFORMS.get(p, {}).get('color', '#666666') for p in platforms]
        
        x = np.arange(len(platforms))
        bars = ax.bar(x, avg_prices, color=colors, alpha=0.8)
        
        ax.set_xticks(x)
        ax.set_xticklabels([PLATFORMS.get(p, {}).get('name', p) for p in platforms])
        ax.set_ylabel('Average Price')
        ax.set_title('Price Comparison')
        
        for bar, price in zip(bars, avg_prices):
            ax.text(bar.get_x() + bar.get_width()/2, bar.get_height(),
                   f'¥{price:.0f}', ha='center', va='bottom')
    
    def _draw_platform_comparison(self, fig, products: List[Product]):
        pass

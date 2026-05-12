#!/usr/bin/env python3
"""
电商商品价格采集与对比工具 - 命令行接口
"""
import argparse
import json
import sys
import os
from datetime import datetime
from typing import List, Optional

try:
    from rich.console import Console
    from rich.table import Table
    from rich.panel import Panel
    from rich.progress import Progress, SpinnerColumn, TextColumn
    from rich import print as rprint
    HAS_RICH = True
except ImportError:
    HAS_RICH = False
    Console = None

from scraper import ScraperManager
from processor import DataProcessor, DataAnalyzer
from visualizer import Visualizer
from models import Product, SearchResult
from config import PLATFORMS, OUTPUT_DIR


console = Console() if HAS_RICH else None


class PriceComparator:
    """价格对比工具主类"""
    
    def __init__(self, platforms: Optional[List[str]] = None, output_dir: str = OUTPUT_DIR):
        self.scraper = ScraperManager(platforms)
        self.processor = DataProcessor()
        self.analyzer = DataAnalyzer(self.processor)
        self.visualizer = Visualizer(output_dir)
        self.output_dir = output_dir
        
        os.makedirs(output_dir, exist_ok=True)
    
    def search(self, keyword: str, pages: int = 1, 
               sort_by: str = 'price', platforms: Optional[List[str]] = None) -> SearchResult:
        """执行搜索"""
        if HAS_RICH and console:
            with Progress(
                SpinnerColumn(),
                TextColumn("[progress.description]{task.description}"),
                console=console,
            ) as progress:
                task = progress.add_task(f"Searching for '{keyword}'...", total=None)
                
                if platforms:
                    all_products = []
                    for platform in platforms:
                        products = self.scraper.search_platform(keyword, platform, pages)
                        all_products.extend(products)
                else:
                    all_products = self.scraper.search_all(keyword, pages)
                
                progress.update(task, description="Processing data...")
                processed = self.processor.process(all_products, sort_by=sort_by)
        else:
            print(f"Searching for '{keyword}'...")
            
            if platforms:
                all_products = []
                for platform in platforms:
                    products = self.scraper.search_platform(keyword, platform, pages)
                    all_products.extend(products)
            else:
                all_products = self.scraper.search_all(keyword, pages)
            
            processed = self.processor.process(all_products, sort_by=sort_by)
        
        search_platforms = list(set(p.platform for p in processed))
        
        return SearchResult(
            keyword=keyword,
            products=processed,
            total_count=len(processed),
            platforms=search_platforms
        )
    
    def analyze(self, products: List[Product]) -> dict:
        """分析数据"""
        comparison = self.analyzer.compare_products(products)
        trend = self.analyzer.calculate_price_trend(products)
        recommendations = self.analyzer.recommend_best_value(products)
        summary = self.analyzer.generate_summary(products)
        
        return {
            'comparison': comparison,
            'trend': trend,
            'recommendations': recommendations,
            'summary': summary
        }
    
    def generate_report(self, keyword: str, products: List[Product], 
                       analysis: dict, save_charts: bool = True) -> str:
        """生成报告"""
        report_lines = []
        report_lines.append(f"\n{'='*60}")
        report_lines.append(f"电商商品价格对比报告")
        report_lines.append(f"关键词: {keyword}")
        report_lines.append(f"生成时间: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
        report_lines.append(f"{'='*60}\n")
        
        summary = analysis['summary']
        report_lines.append("【数据概览】")
        report_lines.append(f"  商品总数: {summary['total']}")
        if 'price_stats' in summary:
            ps = summary['price_stats']
            report_lines.append(f"  价格范围: ¥{ps['min']:.2f} - ¥{ps['max']:.2f}")
            report_lines.append(f"  平均价格: ¥{ps['avg']:.2f}")
        
        report_lines.append("\n【平台分布】")
        for platform, count in summary.get('platforms', {}).items():
            platform_name = PLATFORMS.get(platform, {}).get('name', platform)
            report_lines.append(f"  {platform_name}: {count} 个商品")
        
        recommendations = analysis['recommendations']
        if recommendations:
            report_lines.append("\n【性价比推荐 TOP 5】")
            for rec in recommendations[:5]:
                product = rec['product']
                report_lines.append(f"  {rec['rank']}. {product['name'][:40]}...")
                report_lines.append(f"     价格: ¥{product['price']:.2f} | 平台: {PLATFORMS.get(product['platform'], {}).get('name', product['platform'])}")
                report_lines.append(f"     性价比评分: {rec['value_score']:.3f} | {rec['recommendation_label']}")
        
        report_lines.append(f"\n{'='*60}\n")
        
        report_content = '\n'.join(report_lines)
        
        report_path = os.path.join(self.output_dir, f"report_{keyword}_{datetime.now().strftime('%Y%m%d_%H%M%S')}.txt")
        with open(report_path, 'w', encoding='utf-8') as f:
            f.write(report_content)
        
        if save_charts:
            self.visualizer.generate_all_charts(products)
        
        return report_path


def display_results(result: SearchResult, analysis: dict):
    """显示结果（Rich格式）"""
    if not HAS_RICH or not console:
        print(f"\n找到 {result.total_count} 个商品")
        for i, p in enumerate(result.products[:10], 1):
            print(f"{i}. {p.name[:40]}... - ¥{p.price:.2f} ({p.platform_name})")
        return
    
    console.print(Panel.fit(
        f"[bold blue]搜索关键词:[/] {result.keyword}\n"
        f"[bold blue]商品总数:[/] {result.total_count}\n"
        f"[bold blue]搜索时间:[/] {result.search_time}",
        title="搜索结果"
    ))
    
    table = Table(title="商品列表（按价格排序）", show_header=True, header_style="bold magenta")
    table.add_column("排名", style="dim", width=6)
    table.add_column("商品名称", width=35)
    table.add_column("价格", justify="right", style="green")
    table.add_column("销量", justify="right")
    table.add_column("评分", justify="right")
    table.add_column("平台", style="cyan")
    table.add_column("推荐", style="yellow")
    
    recommendations = analysis.get('recommendations', [])
    recommended_ids = {rec['product']['product_id'] for rec in recommendations[:3]}
    
    for i, product in enumerate(result.products[:20], 1):
        rec_label = "⭐ 推荐" if product.product_id in recommended_ids else ""
        table.add_row(
            str(i),
            product.name[:35] + "..." if len(product.name) > 35 else product.name,
            f"¥{product.price:.2f}",
            product.sales_display,
            f"{product.rating:.1f}",
            product.platform_name,
            rec_label
        )
    
    console.print(table)
    
    if analysis.get('recommendations'):
        rec_table = Table(title="性价比推荐 TOP 5", show_header=True, header_style="bold green")
        rec_table.add_column("排名", width=6)
        rec_table.add_column("商品名称", width=30)
        rec_table.add_column("价格", justify="right")
        rec_table.add_column("评分", justify="right")
        rec_table.add_column("推荐等级", style="bold")
        
        for rec in analysis['recommendations'][:5]:
            product = rec['product']
            level_style = {
                'excellent': 'bold green',
                'good': 'bold yellow',
                'normal': 'white'
            }.get(rec['recommendation_level'], 'white')
            
            rec_table.add_row(
                str(rec['rank']),
                product['name'][:30] + "...",
                f"¥{product['price']:.2f}",
                f"{rec['value_score']:.3f}",
                f"[{level_style}]{rec['recommendation_label']}[/{level_style}]"
            )
        
        console.print(rec_table)


def main():
    """主函数"""
    parser = argparse.ArgumentParser(
        description='电商商品价格采集与对比工具',
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog='''
示例:
  %(prog)s search "iPhone 15"                    # 搜索iPhone 15
  %(prog)s search "华为手机" -p jd taobao        # 仅搜索京东和淘宝
  %(prog)s search "笔记本" --sort sales          # 按销量排序
  %(prog)s search "耳机" --pages 2               # 搜索2页
  %(prog)s search "手机" --save --charts         # 保存报告和图表
        '''
    )
    
    subparsers = parser.add_subparsers(dest='command', help='命令')
    
    search_parser = subparsers.add_parser('search', help='搜索商品')
    search_parser.add_argument('keyword', help='搜索关键词')
    search_parser.add_argument('-p', '--platforms', nargs='+', 
                               choices=['jd', 'taobao', 'pdd'],
                               help='指定搜索平台')
    search_parser.add_argument('--pages', type=int, default=1,
                               help='搜索页数（默认1页）')
    search_parser.add_argument('--sort', choices=['price', 'sales', 'rating', 'value'],
                               default='price', help='排序方式（默认价格）')
    search_parser.add_argument('--save', action='store_true',
                               help='保存结果到文件')
    search_parser.add_argument('--charts', action='store_true',
                               help='生成图表')
    search_parser.add_argument('-o', '--output', default=OUTPUT_DIR,
                               help='输出目录')
    
    args = parser.parse_args()
    
    if args.command is None:
        parser.print_help()
        return
    
    if args.command == 'search':
        comparator = PriceComparator(
            platforms=args.platforms,
            output_dir=args.output
        )
        
        result = comparator.search(
            keyword=args.keyword,
            pages=args.pages,
            sort_by=args.sort,
            platforms=args.platforms
        )
        
        if result.total_count == 0:
            if HAS_RICH and console:
                console.print("[yellow]未找到任何商品[/]")
            else:
                print("未找到任何商品")
            return
        
        analysis = comparator.analyze(result.products)
        
        display_results(result, analysis)
        
        if args.save or args.charts:
            report_path = comparator.generate_report(
                args.keyword,
                result.products,
                analysis,
                save_charts=args.charts
            )
            
            if HAS_RICH and console:
                console.print(f"\n[green]报告已保存到: {report_path}[/]")
            else:
                print(f"\n报告已保存到: {report_path}")
            
            if args.charts:
                charts = comparator.visualizer.generate_all_charts(result.products)
                if HAS_RICH and console:
                    console.print(f"[green]图表已生成: {len(charts)} 个[/]")
                else:
                    print(f"图表已生成: {len(charts)} 个")
        
        json_output = {
            'search': result.to_dict(),
            'analysis': {
                'summary': analysis['summary'],
                'trend': analysis['trend'],
                'recommendations': analysis['recommendations']
            }
        }
        
        json_path = os.path.join(args.output, f"result_{args.keyword}_{datetime.now().strftime('%Y%m%d_%H%M%S')}.json")
        with open(json_path, 'w', encoding='utf-8') as f:
            json.dump(json_output, f, ensure_ascii=False, indent=2)
        
        if HAS_RICH and console:
            console.print(f"[blue]JSON数据已保存到: {json_path}[/]")


if __name__ == '__main__':
    main()

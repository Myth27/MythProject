"""
电商商品价格采集与对比工具 - 配置文件
"""

PLATFORMS = {
    'jd': {
        'name': '京东',
        'base_url': 'https://search.jd.com/Search',
        'color': '#E4393D',
        'icon': '🛒'
    },
    'taobao': {
        'name': '淘宝',
        'base_url': 'https://s.taobao.com/search',
        'color': '#FF5000',
        'icon': '🛍️'
    },
    'pdd': {
        'name': '拼多多',
        'base_url': 'https://mobile.yangkeduo.com/',
        'color': '#E02E24',
        'icon': '🛠️'
    }
}

DEFAULT_HEADERS = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
    'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8',
}

REQUEST_TIMEOUT = 10
REQUEST_DELAY = (1, 3)

OUTPUT_DIR = 'output'
CACHE_DIR = 'cache'

PRICE_WEIGHT = 0.4
SALES_WEIGHT = 0.3
RATING_WEIGHT = 0.3

EXCELLENT_THRESHOLD = 0.8
GOOD_THRESHOLD = 0.6

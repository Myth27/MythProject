"""
示例数据 - 用于Web演示页面初始化
"""
from models import Product

SAMPLE_PRODUCTS = [
    Product(
        name="iPhone 15 Pro Max 256GB 原色钛金属",
        price=9999.00,
        sales=58234,
        rating=4.9,
        shop_name="Apple京东自营旗舰店",
        shop_rating=4.9,
        platform="jd",
        url="https://item.jd.com/100046583945.html",
        product_id="jd_iphone15pm",
        location="北京"
    ),
    Product(
        name="iPhone 15 Pro Max 256GB 原色钛金属",
        price=9499.00,
        sales=42156,
        rating=4.8,
        shop_name="Apple天猫官方旗舰店",
        shop_rating=4.8,
        platform="taobao",
        url="https://detail.tmall.com/item.htm?id=745689234156",
        product_id="tb_iphone15pm",
        location="上海"
    ),
    Product(
        name="iPhone 15 Pro Max 256GB 原色钛金属",
        price=9299.00,
        sales=89345,
        rating=4.7,
        shop_name="Apple拼多多官方旗舰店",
        shop_rating=4.6,
        platform="pdd",
        url="https://mobile.yangkeduo.com/goods.html?goods_id=456789123",
        product_id="pdd_iphone15pm",
        location="深圳"
    ),
    Product(
        name="华为Mate60 Pro 256GB 雅丹黑",
        price=6999.00,
        sales=78456,
        rating=4.9,
        shop_name="华为京东自营旗舰店",
        shop_rating=4.9,
        platform="jd",
        url="https://item.jd.com/100056734891.html",
        product_id="jd_mate60pro",
        location="深圳"
    ),
    Product(
        name="华为Mate60 Pro 256GB 雅丹黑",
        price=6899.00,
        sales=56789,
        rating=4.8,
        shop_name="华为天猫官方旗舰店",
        shop_rating=4.8,
        platform="taobao",
        url="https://detail.tmall.com/item.htm?id=756789123456",
        product_id="tb_mate60pro",
        location="深圳"
    ),
    Product(
        name="华为Mate60 Pro 256GB 雅丹黑",
        price=6599.00,
        sales=123456,
        rating=4.7,
        shop_name="华为拼多多品牌店",
        shop_rating=4.5,
        platform="pdd",
        url="https://mobile.yangkeduo.com/goods.html?goods_id=567891234",
        product_id="pdd_mate60pro",
        location="深圳"
    ),
    Product(
        name="小米14 Pro 256GB 黑色",
        price=4999.00,
        sales=65432,
        rating=4.8,
        shop_name="小米京东自营旗舰店",
        shop_rating=4.8,
        platform="jd",
        url="https://item.jd.com/100067845912.html",
        product_id="jd_mi14pro",
        location="北京"
    ),
    Product(
        name="小米14 Pro 256GB 黑色",
        price=4899.00,
        sales=45678,
        rating=4.7,
        shop_name="小米天猫官方旗舰店",
        shop_rating=4.7,
        platform="taobao",
        url="https://detail.tmall.com/item.htm?id=767890123456",
        product_id="tb_mi14pro",
        location="北京"
    ),
    Product(
        name="小米14 Pro 256GB 黑色",
        price=4599.00,
        sales=98765,
        rating=4.6,
        shop_name="小米拼多多专卖店",
        shop_rating=4.4,
        platform="pdd",
        url="https://mobile.yangkeduo.com/goods.html?goods_id=678912345",
        product_id="pdd_mi14pro",
        location="北京"
    ),
    Product(
        name="OPPO Find X7 Pro 256GB 大漠银月",
        price=5999.00,
        sales=34567,
        rating=4.8,
        shop_name="OPPO京东自营旗舰店",
        shop_rating=4.8,
        platform="jd",
        url="https://item.jd.com/100078956123.html",
        product_id="jd_oppofindx7",
        location="东莞"
    ),
    Product(
        name="OPPO Find X7 Pro 256GB 大漠银月",
        price=5799.00,
        sales=23456,
        rating=4.7,
        shop_name="OPPO天猫官方旗舰店",
        shop_rating=4.7,
        platform="taobao",
        url="https://detail.tmall.com/item.htm?id=778901234567",
        product_id="tb_oppofindx7",
        location="东莞"
    ),
    Product(
        name="OPPO Find X7 Pro 256GB 大漠银月",
        price=5499.00,
        sales=56789,
        rating=4.6,
        shop_name="OPPO拼多多品牌店",
        shop_rating=4.5,
        platform="pdd",
        url="https://mobile.yangkeduo.com/goods.html?goods_id=789123456",
        product_id="pdd_oppofindx7",
        location="东莞"
    ),
]

SAMPLE_KEYWORD = "手机"

SAMPLE_RESULT = {
    "keyword": SAMPLE_KEYWORD,
    "total_count": len(SAMPLE_PRODUCTS),
    "search_time": "2024-01-15 10:30:00",
    "platforms": ["jd", "taobao", "pdd"],
    "summary": {
        "total": 12,
        "platforms": {"jd": 4, "taobao": 4, "pdd": 4},
        "price_stats": {
            "min": 4599.00,
            "max": 9999.00,
            "avg": 6849.08,
            "median": 6299.00
        },
        "sales_stats": {
            "min": 23456,
            "max": 123456,
            "avg": 62633
        },
        "rating_stats": {
            "min": 4.6,
            "max": 4.9,
            "avg": 4.75
        }
    },
    "recommendations": [
        {
            "rank": 1,
            "product_name": "小米14 Pro 256GB 黑色",
            "platform": "pdd",
            "price": 4599.00,
            "value_score": 0.892,
            "recommendation_label": "强烈推荐"
        },
        {
            "rank": 2,
            "product_name": "华为Mate60 Pro 256GB 雅丹黑",
            "platform": "pdd",
            "price": 6599.00,
            "value_score": 0.856,
            "recommendation_label": "强烈推荐"
        },
        {
            "rank": 3,
            "product_name": "OPPO Find X7 Pro 256GB 大漠银月",
            "platform": "pdd",
            "price": 5499.00,
            "value_score": 0.823,
            "recommendation_label": "强烈推荐"
        },
        {
            "rank": 4,
            "product_name": "小米14 Pro 256GB 黑色",
            "platform": "taobao",
            "price": 4899.00,
            "value_score": 0.789,
            "recommendation_label": "推荐购买"
        },
        {
            "rank": 5,
            "product_name": "华为Mate60 Pro 256GB 雅丹黑",
            "platform": "taobao",
            "price": 6899.00,
            "value_score": 0.756,
            "recommendation_label": "推荐购买"
        }
    ]
}

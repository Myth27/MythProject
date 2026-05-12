from table_processor import TableProcessor


def main():
    processor = TableProcessor()

    sample_data = [
        {'姓名': '张三', '年龄': 25, '城市': '北京', '工资': 8000},
        {'姓名': '李四', '年龄': 30, '城市': '上海', '工资': 12000},
        {'姓名': '王五', '年龄': 28, '城市': '广州', '工资': 10000},
        {'姓名': '赵六', '年龄': 35, '城市': '深圳', '工资': 15000},
        {'姓名': '孙七', '年龄': 22, '城市': '北京', '工资': 6000},
        {'姓名': '周八', '年龄': 32, '城市': '上海', '工资': 13000}
    ]

    processor.set_data(sample_data)
    print("=" * 50)
    print("1. 初始数据预览")
    print("=" * 50)
    processor.preview()

    print("\n" + "=" * 50)
    print("2. 数据统计信息")
    print("=" * 50)
    stats = processor.get_statistics()
    print(f"数据形状: {stats['shape']}")
    print(f"列名: {stats['columns']}")
    print(f"数值列: {stats['numeric_columns']}")
    if 'numeric_stats' in stats:
        print("\n数值统计:")
        for col in stats['numeric_stats']:
            print(f"  {col}: {stats['numeric_stats'][col]}")

    print("\n" + "=" * 50)
    print("3. 筛选工资大于10000的数据")
    print("=" * 50)
    processor.filter_by_value('工资', 10000, '>')
    processor.preview()

    processor.set_data(sample_data)
    print("\n" + "=" * 50)
    print("4. 按城市筛选（北京）")
    print("=" * 50)
    processor.filter_by_value('城市', '北京')
    processor.preview()

    processor.set_data(sample_data)
    print("\n" + "=" * 50)
    print("5. 添加新列（奖金）")
    print("=" * 50)
    processor.add_column('奖金', [1000, 1500, 1200, 1800, 800, 1600])
    processor.add_column('总收入', processor.get_data()['工资'] + processor.get_data()['奖金'])
    processor.preview()

    processor.set_data(sample_data)
    print("\n" + "=" * 50)
    print("6. 按工资降序排序")
    print("=" * 50)
    processor.sort_data('工资', ascending=False)
    processor.preview()

    processor.set_data(sample_data)
    print("\n" + "=" * 50)
    print("7. 添加新行")
    print("=" * 50)
    processor.add_row({'姓名': '吴九', '年龄': 27, '城市': '杭州', '工资': 9500})
    processor.preview()

    processor.set_data(sample_data)
    print("\n" + "=" * 50)
    print("8. 保存为CSV和Excel文件")
    print("=" * 50)
    processor.save_csv('sample_data.csv')
    processor.save_excel('sample_data.xlsx')
    print("文件已保存: sample_data.csv 和 sample_data.xlsx")

    print("\n" + "=" * 50)
    print("9. 重新加载CSV文件")
    print("=" * 50)
    processor.load_csv('sample_data.csv')
    processor.preview()


if __name__ == "__main__":
    main()

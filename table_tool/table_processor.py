import pandas as pd
import os
from typing import List, Dict, Union, Any, Optional


class TableProcessor:
    def __init__(self):
        self.df: Optional[pd.DataFrame] = None

    def load_csv(self, file_path: str, encoding: str = 'utf-8', **kwargs) -> None:
        if not os.path.exists(file_path):
            raise FileNotFoundError(f"文件不存在: {file_path}")
        self.df = pd.read_csv(file_path, encoding=encoding, **kwargs)

    def load_excel(self, file_path: str, sheet_name: Union[int, str] = 0, **kwargs) -> None:
        if not os.path.exists(file_path):
            raise FileNotFoundError(f"文件不存在: {file_path}")
        self.df = pd.read_excel(file_path, sheet_name=sheet_name, **kwargs)

    def save_csv(self, file_path: str, encoding: str = 'utf-8', index: bool = False, **kwargs) -> None:
        if self.df is None:
            raise ValueError("没有数据可保存，请先加载或创建数据")
        self.df.to_csv(file_path, encoding=encoding, index=index, **kwargs)

    def save_excel(self, file_path: str, sheet_name: str = 'Sheet1', index: bool = False, **kwargs) -> None:
        if self.df is None:
            raise ValueError("没有数据可保存，请先加载或创建数据")
        self.df.to_excel(file_path, sheet_name=sheet_name, index=index, **kwargs)

    def get_data(self) -> Optional[pd.DataFrame]:
        return self.df

    def set_data(self, data: Union[pd.DataFrame, List[Dict], Dict]) -> None:
        if isinstance(data, pd.DataFrame):
            self.df = data
        elif isinstance(data, list) and all(isinstance(item, dict) for item in data):
            self.df = pd.DataFrame(data)
        elif isinstance(data, dict):
            self.df = pd.DataFrame([data])
        else:
            raise TypeError("数据格式不支持，请使用DataFrame、字典列表或单个字典")

    def get_shape(self) -> tuple:
        if self.df is None:
            raise ValueError("没有数据")
        return self.df.shape

    def get_columns(self) -> List[str]:
        if self.df is None:
            raise ValueError("没有数据")
        return list(self.df.columns)

    def filter_rows(self, condition: str) -> None:
        if self.df is None:
            raise ValueError("没有数据")
        self.df = self.df.query(condition)

    def filter_by_value(self, column: str, value: Any, operator: str = '==') -> None:
        if self.df is None:
            raise ValueError("没有数据")
        if column not in self.df.columns:
            raise ValueError(f"列 '{column}' 不存在")
        
        ops = {
            '==': self.df[column] == value,
            '!=': self.df[column] != value,
            '>': self.df[column] > value,
            '>=': self.df[column] >= value,
            '<': self.df[column] < value,
            '<=': self.df[column] <= value,
            'contains': self.df[column].astype(str).str.contains(str(value)),
            'in': self.df[column].isin(value if isinstance(value, list) else [value])
        }
        
        if operator not in ops:
            raise ValueError(f"不支持的操作符: {operator}")
        
        self.df = self.df[ops[operator]]

    def add_column(self, column_name: str, values: Union[List, Any]) -> None:
        if self.df is None:
            raise ValueError("没有数据")
        if isinstance(values, list):
            if len(values) != len(self.df):
                raise ValueError(f"值的数量 ({len(values)}) 与行数 ({len(self.df)}) 不匹配")
            self.df[column_name] = values
        else:
            self.df[column_name] = values

    def delete_column(self, column_name: str) -> None:
        if self.df is None:
            raise ValueError("没有数据")
        if column_name not in self.df.columns:
            raise ValueError(f"列 '{column_name}' 不存在")
        self.df.drop(columns=[column_name], inplace=True)

    def rename_column(self, old_name: str, new_name: str) -> None:
        if self.df is None:
            raise ValueError("没有数据")
        if old_name not in self.df.columns:
            raise ValueError(f"列 '{old_name}' 不存在")
        self.df.rename(columns={old_name: new_name}, inplace=True)

    def add_row(self, data: Dict) -> None:
        if self.df is None:
            self.df = pd.DataFrame([data])
        else:
            new_row = pd.DataFrame([data])
            self.df = pd.concat([self.df, new_row], ignore_index=True)

    def delete_rows(self, indices: Union[int, List[int]]) -> None:
        if self.df is None:
            raise ValueError("没有数据")
        if isinstance(indices, int):
            indices = [indices]
        self.df.drop(indices, inplace=True)
        self.df.reset_index(drop=True, inplace=True)

    def get_statistics(self) -> Dict[str, Any]:
        if self.df is None:
            raise ValueError("没有数据")
        
        stats = {
            'shape': self.df.shape,
            'columns': list(self.df.columns),
            'numeric_columns': list(self.df.select_dtypes(include=['number']).columns),
            'missing_values': self.df.isnull().sum().to_dict()
        }
        
        if stats['numeric_columns']:
            stats['numeric_stats'] = self.df[stats['numeric_columns']].describe().to_dict()
        
        return stats

    def sort_data(self, by: Union[str, List[str]], ascending: bool = True) -> None:
        if self.df is None:
            raise ValueError("没有数据")
        if isinstance(by, str):
            by = [by]
        for col in by:
            if col not in self.df.columns:
                raise ValueError(f"列 '{col}' 不存在")
        self.df.sort_values(by=by, ascending=ascending, inplace=True)
        self.df.reset_index(drop=True, inplace=True)

    def drop_duplicates(self) -> None:
        if self.df is None:
            raise ValueError("没有数据")
        self.df.drop_duplicates(inplace=True)
        self.df.reset_index(drop=True, inplace=True)

    def fill_missing(self, value: Any = None, method: Optional[str] = None) -> None:
        if self.df is None:
            raise ValueError("没有数据")
        if method is not None:
            self.df.fillna(method=method, inplace=True)
        elif value is not None:
            self.df.fillna(value, inplace=True)

    def head(self, n: int = 5) -> pd.DataFrame:
        if self.df is None:
            raise ValueError("没有数据")
        return self.df.head(n)

    def tail(self, n: int = 5) -> pd.DataFrame:
        if self.df is None:
            raise ValueError("没有数据")
        return self.df.tail(n)

    def preview(self, n: int = 5) -> None:
        if self.df is None:
            raise ValueError("没有数据")
        print(f"数据预览 (前{n}行):")
        print(self.df.head(n))
        print(f"\n数据形状: {self.df.shape}")
        print(f"列名: {list(self.df.columns)}")

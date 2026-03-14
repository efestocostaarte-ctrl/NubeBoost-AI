import argparse
import pandas as pd
from src.models.categorization import Categorizer

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--data', required=True, help='CSV path with columns: title,label')
    parser.add_argument('--out', required=False, default='v1', help='Model version name')
    args = parser.parse_args()

    df = pd.read_csv(args.data)
    if 'title' not in df.columns or 'label' not in df.columns:
        raise SystemExit('CSV must include title and label columns')

    texts = df['title'].fillna('').astype(str).tolist()
    labels = df['label'].astype(str).tolist()

    cat = Categorizer()
    cat.fit(texts, labels)
    cat.save(args.out)
    print('Model saved as', args.out)

if __name__ == '__main__':
    main()

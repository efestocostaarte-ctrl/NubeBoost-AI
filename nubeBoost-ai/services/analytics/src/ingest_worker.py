import os
import json
import time
from pathlib import Path

try:
    import redis
except Exception:
    redis = None

from src.validators import validate_product, validate_order
from src.models.categorization import Categorizer

MODEL_NAME = os.environ.get('CATEG_MODEL', 'v1')
REDIS_URL = os.environ.get('REDIS_URL', 'redis://redis:6379/0')
INGEST_QUEUE = os.environ.get('INGEST_QUEUE', 'ingest_queue')

STORAGE_DIR = Path(__file__).resolve().parents[1] / 'storage'
STORAGE_DIR.mkdir(parents=True, exist_ok=True)

def run():
    if redis is None:
        print('redis library not available, ingest worker disabled')
        return

    r = redis.from_url(REDIS_URL)

    cat = Categorizer()
    if not cat.load(MODEL_NAME):
        print('Categorizer model not found, predictions disabled')
        cat = None

    print('Ingest worker started, listening on', INGEST_QUEUE)
    while True:
        try:
            item = r.blpop(INGEST_QUEUE, timeout=5)
            if not item:
                time.sleep(1)
                continue
            _, payload = item
            msg = json.loads(payload)
            kind = msg.get('type')
            data = msg.get('data')
            if kind == 'product':
                ok, err = validate_product(data)
                if not ok:
                    print('Invalid product:', err)
                    continue
                if cat:
                    cat_pred = cat.predict([data.get('title', '')])[0]
                    data['categoria_normalizada'] = cat_pred
                # persist demo
                fname = STORAGE_DIR / f"product_{data.get('id')}.json"
                fname.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding='utf-8')
                print('Stored product', data.get('id'))
            elif kind == 'order':
                ok, err = validate_order(data)
                if not ok:
                    print('Invalid order:', err)
                    continue
                fname = STORAGE_DIR / f"order_{data.get('order_id')}.json"
                fname.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding='utf-8')
                print('Stored order', data.get('order_id'))
            else:
                print('Unknown message kind', kind)
        except Exception as e:
            print('Ingest worker error', e)
            time.sleep(2)

if __name__ == '__main__':
    run()

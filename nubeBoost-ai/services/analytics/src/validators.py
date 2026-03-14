import json
from jsonschema import validate, ValidationError
from pathlib import Path

SCHEMAS_DIR = Path(__file__).resolve().parents[1] / 'schemas'

def load_schema(name):
    p = SCHEMAS_DIR / name
    if not p.exists():
        raise FileNotFoundError(str(p))
    return json.loads(p.read_text(encoding='utf-8'))

def validate_product(product):
    schema = load_schema('product_schema.json')
    try:
        validate(instance=product, schema=schema)
        return True, None
    except ValidationError as e:
        return False, str(e)

def validate_order(order):
    schema = load_schema('order_schema.json')
    try:
        validate(instance=order, schema=schema)
        return True, None
    except ValidationError as e:
        return False, str(e)

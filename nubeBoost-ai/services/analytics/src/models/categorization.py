import os
import json
import joblib
import numpy as np

try:
    from sentence_transformers import SentenceTransformer
    STM_AVAILABLE = True
except Exception:
    STM_AVAILABLE = False

from sklearn.neural_network import MLPClassifier
from sklearn.preprocessing import LabelEncoder

MODEL_DIR = os.path.join(os.path.dirname(__file__), '..', '..', 'models', 'categorization')
os.makedirs(MODEL_DIR, exist_ok=True)

class Categorizer:
    def __init__(self, model_name='all-MiniLM-L6-v2'):
        self.model_name = model_name
        self.encoder = None
        self.clf = None
        self.embedder = None
        if STM_AVAILABLE:
            try:
                self.embedder = SentenceTransformer(self.model_name)
            except Exception:
                self.embedder = None

    def fit(self, texts, labels):
        # encode labels
        self.encoder = LabelEncoder()
        y = self.encoder.fit_transform(labels)

        # get embeddings (or simple bag of chars fallback)
        X = self._embeddings(texts)

        # simple MLP classifier
        self.clf = MLPClassifier(hidden_layer_sizes=(128,64), max_iter=300)
        self.clf.fit(X, y)

    def predict(self, texts):
        X = self._embeddings(texts)
        if self.clf is None:
            raise RuntimeError('Model not trained')
        ypred = self.clf.predict(X)
        return self.encoder.inverse_transform(ypred)

    def predict_proba(self, texts):
        X = self._embeddings(texts)
        if self.clf is None:
            raise RuntimeError('Model not trained')
        probs = self.clf.predict_proba(X)
        return probs

    def _embeddings(self, texts):
        if self.embedder:
            try:
                emb = self.embedder.encode(list(texts), convert_to_numpy=True)
                return emb
            except Exception:
                pass
        # fallback: simple character n-gram count vector (very small)
        return np.array([self._simple_vector(t) for t in texts])

    def _simple_vector(self, text, dim=128):
        v = np.zeros(dim)
        s = (text or '').lower()
        for i,ch in enumerate(s[:dim]):
            v[i] = ord(ch) % 97
        return v

    def save(self, name='v1'):
        meta = {
            'model_name': self.model_name,
        }
        joblib.dump(self.clf, os.path.join(MODEL_DIR, f'{name}.clf'))
        joblib.dump(self.encoder, os.path.join(MODEL_DIR, f'{name}.enc'))
        with open(os.path.join(MODEL_DIR, f'{name}.meta.json'), 'w') as f:
            json.dump(meta, f)

    def load(self, name='v1'):
        clf_path = os.path.join(MODEL_DIR, f'{name}.clf')
        enc_path = os.path.join(MODEL_DIR, f'{name}.enc')
        meta_path = os.path.join(MODEL_DIR, f'{name}.meta.json')
        if os.path.exists(clf_path) and os.path.exists(enc_path):
            self.clf = joblib.load(clf_path)
            self.encoder = joblib.load(enc_path)
            if os.path.exists(meta_path):
                with open(meta_path,'r') as f:
                    meta = json.load(f)
                    self.model_name = meta.get('model_name', self.model_name)
            # try to init embedder
            if STM_AVAILABLE:
                try:
                    self.embedder = SentenceTransformer(self.model_name)
                except Exception:
                    self.embedder = None
            return True
        return False


def quick_demo():
    cat = Categorizer()
    texts = ['Camisa de algodón blanca talla M','Zapatos deportivos running','Caja de galletas sabor vainilla']
    labels = ['Ropa','Calzado','Alimentos']
    cat.fit(texts, labels)
    preds = cat.predict(['Remera azul','Tenis deportivos para correr','Galletas integrales'])
    print('Preds:', preds)

if __name__ == '__main__':
    quick_demo()

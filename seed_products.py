import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend.settings')
django.setup()

from api.models import Product

products = [
    {
        "name": "Smartphone",
        "price": 699.99,
        "description": "High-end smartphone with a stunning display.",
        "image_url": "https://via.placeholder.com/150"
    },
    {
        "name": "Laptop",
        "price": 1299.99,
        "description": "Powerful laptop for work and play.",
        "image_url": "https://via.placeholder.com/150"
    },
    {
        "name": "Headphones",
        "price": 199.99,
        "description": "Noise-cancelling headphones for immersive audio.",
        "image_url": "https://via.placeholder.com/150"
    },
    {
        "name": "Smartwatch",
        "price": 249.99,
        "description": "Stylish smartwatch with health tracking features.",
        "image_url": "https://via.placeholder.com/150"
    }
]

for p_data in products:
    Product.objects.get_or_create(**p_data)

print("Seeded products!")

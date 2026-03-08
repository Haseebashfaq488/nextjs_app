'use client';
import React, { useState, useEffect } from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Container,
  Grid,
  Card,
  CardContent,
  CardMedia,
  IconButton,
  Badge,
  Drawer,
  Box,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Snackbar,
  Alert,
  List,
  ListItem,
  ListItemText,
  Divider,
} from '@mui/material';
import { ShoppingCart, Delete, Add, Remove } from '@mui/icons-material';

export default function Home() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState({ items: [], total_price: 0 });
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isRegister, setIsRegister] = useState(false);
  const [authData, setAuthData] = useState({ username: '', password: '', email: '' });
  const [user, setUser] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  useEffect(() => {
    fetchProducts();
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('access_token');
      if (token) {
        fetchCart();
        setUser({ username: 'User' }); // Simplified for demo
      }
    }
  }, []);

  const getAuthHeaders = () => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('access_token') : null;
    return token ? { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' } : { 'Content-Type': 'application/json' };
  };

  const fetchProducts = async () => {
    try {
      const res = await fetch('/api/products');
      const data = await res.json();
      setProducts(data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchCart = async () => {
    try {
      const res = await fetch('/api/cart', {
        headers: getAuthHeaders(),
      });
      const data = await res.json();
      setCart(data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAuth = async () => {
    try {
      const url = isRegister ? '/api/auth/register' : '/api/auth/login';
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(authData),
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.detail || 'Auth failed');

      if (isRegister) {
        setSnackbar({ open: true, message: 'Registered successfully! Please login.', severity: 'success' });
        setIsRegister(false);
      } else {
        localStorage.setItem('access_token', data.access);
        localStorage.setItem('refresh_token', data.refresh);
        setUser({ username: authData.username });
        fetchCart();
        setIsAuthOpen(false);
        setSnackbar({ open: true, message: 'Logged in successfully!', severity: 'success' });
      }
    } catch (err) {
      setSnackbar({ open: true, message: 'Auth failed: ' + err.message, severity: 'error' });
    }
  };

  const logout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    setUser(null);
    setCart({ items: [], total_price: 0 });
    setSnackbar({ open: true, message: 'Logged out.', severity: 'info' });
  };

  const addToCart = async (productId) => {
    if (!user) {
      setIsAuthOpen(true);
      return;
    }
    try {
      const res = await fetch('/api/cart/add', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ product_id: productId, quantity: 1 }),
      });
      const data = await res.json();
      setCart(data);
      setSnackbar({ open: true, message: 'Added to cart!', severity: 'success' });
    } catch (err) {
      console.error(err);
    }
  };

  const removeFromCart = async (productId) => {
    try {
      const res = await fetch('/api/cart/remove', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ product_id: productId }),
      });
      const data = await res.json();
      setCart(data);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <Box sx={{ flexGrow: 1 }}>
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            OnePage Store
          </Typography>
          {user ? (
            <>
              <Typography sx={{ mr: 2 }}>Hello, {user.username}</Typography>
              <Button color="inherit" onClick={logout}>Logout</Button>
            </>
          ) : (
            <Button color="inherit" onClick={() => setIsAuthOpen(true)}>Login / Register</Button>
          )}
          <IconButton color="inherit" onClick={() => setIsCartOpen(true)}>
            <Badge badgeContent={cart.items.length} color="secondary">
              <ShoppingCart />
            </Badge>
          </IconButton>
        </Toolbar>
      </AppBar>

      <Container sx={{ mt: 4 }}>
        <Typography variant="h4" gutterBottom>Products</Typography>
        <Grid container spacing={3}>
          {products.map((product) => (
            <Grid item key={product.id} xs={12} sm={6} md={4}>
              <Card>
                <CardMedia
                  component="img"
                  height="140"
                  image={product.image_url || 'https://via.placeholder.com/150'}
                  alt={product.name}
                />
                <CardContent>
                  <Typography gutterBottom variant="h5" component="div">
                    {product.name}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {product.description}
                  </Typography>
                  <Typography variant="h6" sx={{ mt: 2 }}>
                    ${product.price}
                  </Typography>
                  <Button
                    variant="contained"
                    fullWidth
                    sx={{ mt: 2 }}
                    onClick={() => addToCart(product.id)}
                  >
                    Add to Cart
                  </Button>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>

      <Drawer anchor="right" open={isCartOpen} onClose={() => setIsCartOpen(false)}>
        <Box sx={{ width: 350, p: 3 }}>
          <Typography variant="h5" gutterBottom>Your Cart</Typography>
          <Divider sx={{ mb: 2 }} />
          <List>
            {cart.items.map((item) => (
              <ListItem key={item.id} secondaryAction={
                <IconButton edge="end" onClick={() => removeFromCart(item.product.id)}>
                  <Delete />
                </IconButton>
              }>
                <ListItemText
                  primary={item.product.name}
                  secondary={`Quantity: ${item.quantity} | $${(item.product.price * item.quantity).toFixed(2)}`}
                />
              </ListItem>
            ))}
          </List>
          {cart.items.length === 0 && <Typography>Cart is empty.</Typography>}
          <Divider sx={{ mt: 2, mb: 2 }} />
          <Typography variant="h6">Total: ${parseFloat(cart.total_price).toFixed(2)}</Typography>
          <Button variant="contained" fullWidth sx={{ mt: 3 }} disabled={cart.items.length === 0}>
            Checkout
          </Button>
        </Box>
      </Drawer>

      <Dialog open={isAuthOpen} onClose={() => setIsAuthOpen(false)}>
        <DialogTitle>{isRegister ? 'Register' : 'Login'}</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Username"
            type="text"
            fullWidth
            value={authData.username}
            onChange={(e) => setAuthData({ ...authData, username: e.target.value })}
          />
          {isRegister && (
            <TextField
              margin="dense"
              label="Email"
              type="email"
              fullWidth
              value={authData.email}
              onChange={(e) => setAuthData({ ...authData, email: e.target.value })}
            />
          )}
          <TextField
            margin="dense"
            label="Password"
            type="password"
            fullWidth
            value={authData.password}
            onChange={(e) => setAuthData({ ...authData, password: e.target.value })}
          />
          <Button sx={{ mt: 2 }} onClick={() => setIsRegister(!isRegister)}>
            {isRegister ? 'Already have an account? Login' : 'Need an account? Register'}
          </Button>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setIsAuthOpen(false)}>Cancel</Button>
          <Button onClick={handleAuth} variant="contained">{isRegister ? 'Register' : 'Login'}</Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={snackbar.open} autoHideDuration={6000} onClose={() => setSnackbar({ ...snackbar, open: false })}>
        <Alert onClose={() => setSnackbar({ ...snackbar, open: false })} severity={snackbar.severity}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}

"use client";

import { useDeferredValue, useEffect, useState } from "react";

import AddRounded from "@mui/icons-material/AddRounded";
import DeleteOutlineRounded from "@mui/icons-material/DeleteOutlineRounded";
import DeleteSweepRounded from "@mui/icons-material/DeleteSweepRounded";
import RemoveRounded from "@mui/icons-material/RemoveRounded";
import ReceiptLongRounded from "@mui/icons-material/ReceiptLongRounded";
import SearchRounded from "@mui/icons-material/SearchRounded";
import ShoppingCartRounded from "@mui/icons-material/ShoppingCartRounded";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Chip from "@mui/material/Chip";
import CircularProgress from "@mui/material/CircularProgress";
import Divider from "@mui/material/Divider";
import Grid from "@mui/material/Grid";
import IconButton from "@mui/material/IconButton";
import InputAdornment from "@mui/material/InputAdornment";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";

import AuthenticatedShell from "@/components/app/AuthenticatedShell";

function formatCurrency(value) {
  return new Intl.NumberFormat("en-IE", {
    currency: "EUR",
    style: "currency",
  }).format(value);
}

function formatDateTime(value) {
  return new Intl.DateTimeFormat("en-IE", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function getStatusTone(status) {
  switch (status) {
    case "delivered":
      return {
        backgroundColor: "rgba(29, 122, 77, 0.12)",
        color: "success.main",
      };
    case "preparing":
      return {
        backgroundColor: "rgba(54, 116, 181, 0.12)",
        color: "primary.main",
      };
    case "cancelled":
      return {
        backgroundColor: "rgba(180, 35, 24, 0.12)",
        color: "error.main",
      };
    default:
      return {
        backgroundColor: "rgba(217, 119, 6, 0.14)",
        color: "secondary.main",
      };
  }
}

function ProductArtwork({ label }) {
  return (
    <Box
      sx={{
        alignItems: "center",
        background:
          "linear-gradient(135deg, rgba(242, 184, 90, 0.32) 0%, rgba(249, 243, 229, 0.98) 100%)",
        border: "1px solid rgba(31, 57, 47, 0.08)",
        borderRadius: 4,
        display: "flex",
        height: 120,
        justifyContent: "center",
        mb: 2,
        overflow: "hidden",
        position: "relative",
      }}
    >
      <Box
        sx={{
          backgroundColor: "#fef3c7",
          borderRadius: 999,
          height: 18,
          left: 28,
          position: "absolute",
          right: 28,
          top: 34,
        }}
      />
      <Box
        sx={{
          backgroundColor: "#1f392f",
          borderRadius: 999,
          height: 24,
          left: 22,
          position: "absolute",
          right: 22,
          top: 48,
        }}
      />
      <Box
        sx={{
          backgroundColor: "#fff7ed",
          borderRadius: 999,
          bottom: 26,
          height: 16,
          left: 30,
          position: "absolute",
          right: 30,
        }}
      />
      <Typography
        sx={{
          color: "rgba(31, 57, 47, 0.64)",
          fontSize: "0.82rem",
          fontWeight: 700,
          letterSpacing: "0.08em",
          mt: 9.5,
          position: "relative",
          textTransform: "uppercase",
        }}
      >
        {label}
      </Typography>
    </Box>
  );
}

function ProductImage({ product }) {
  if (product.imageUrl) {
    return (
      <Box
        alt={product.name}
        component="img"
        loading="lazy"
        src={product.imageUrl}
        sx={{
          border: "1px solid rgba(31, 57, 47, 0.08)",
          borderRadius: 4,
          display: "block",
          height: 120,
          mb: 2,
          objectFit: "cover",
          width: "100%",
        }}
      />
    );
  }

  return <ProductArtwork label={product.name} />;
}

export default function CustomerDashboard({ user }) {
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [cart, setCart] = useState({});
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isOrdersLoading, setIsOrdersLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ message: "", severity: "success" });
  const [ordersError, setOrdersError] = useState("");
  // Defer filtering work slightly so search stays responsive as the menu grows.
  const deferredSearchQuery = useDeferredValue(searchQuery);

  useEffect(() => {
    let active = true;

    async function loadProducts() {
      try {
        setIsLoading(true);
        const response = await fetch("/api/products");
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data?.message || "Unable to load products");
        }

        if (active) {
          setProducts(data);
        }
      } catch (error) {
        if (active) {
          setFeedback({
            message: error.message || "Unable to load products",
            severity: "error",
          });
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    loadProducts();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;

    async function loadOrders() {
      try {
        setIsOrdersLoading(true);
        setOrdersError("");

        const response = await fetch("/api/orders");
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data?.message || "Unable to load orders");
        }

        if (active) {
          setOrders(data);
        }
      } catch (error) {
        if (active) {
          setOrdersError(error.message || "Unable to load orders");
        }
      } finally {
        if (active) {
          setIsOrdersLoading(false);
        }
      }
    }

    loadOrders();

    return () => {
      active = false;
    };
  }, []);

  const cartItems = products
    .filter((product) => (cart[product._id] ?? 0) > 0)
    .map((product) => ({
      ...product,
      quantity: cart[product._id],
      subtotal: product.price * cart[product._id],
    }));

  const normalizedSearchQuery = deferredSearchQuery.trim().toLowerCase();
  const filteredProducts = products.filter((product) => {
    if (!normalizedSearchQuery) {
      return true;
    }

    const haystack = `${product.name} ${product.description || ""}`.toLowerCase();
    return haystack.includes(normalizedSearchQuery);
  });

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotal = cartItems.reduce((sum, item) => sum + item.subtotal, 0);

  function updateQty(productId, delta) {
    setFeedback((current) => (current.severity === "success" ? { ...current, message: "" } : current));
    setCart((previous) => {
      const next = (previous[productId] ?? 0) + delta;

      if (next <= 0) {
        const { [productId]: _removed, ...rest } = previous;
        return rest;
      }

      return { ...previous, [productId]: next };
    });
  }

  function clearCart() {
    setCart({});
  }

  function removeItem(productId) {
    setFeedback((current) => (current.severity === "success" ? { ...current, message: "" } : current));
    setCart((previous) => {
      const { [productId]: _removed, ...rest } = previous;
      return rest;
    });
  }

  async function handleCheckout() {
    setFeedback({ message: "", severity: "success" });
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/orders", {
        body: JSON.stringify({
          items: cartItems.map((item) => ({
            productId: item._id,
            quantity: item.quantity,
          })),
        }),
        headers: {
          "Content-Type": "application/json",
        },
        method: "POST",
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(data?.message || "Unable to place order");
      }

      setCart({});
      // Prepend the new order locally so the recent-orders panel updates without a second fetch.
      setOrders((previous) => [data, ...previous]);
      setFeedback({
        message: `Order placed successfully for ${formatCurrency(data.total || cartTotal)}.`,
        severity: "success",
      });
    } catch (error) {
      setFeedback({
        message: error.message || "Unable to place order",
        severity: "error",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthenticatedShell
      footerText="QuickBites Sandwich Delivery"
      headerBadge={
        <Chip
          color="secondary"
          icon={<ShoppingCartRounded />}
          label={`Cart (${cartCount})`}
          sx={{ fontWeight: 800 }}
        />
      }
      subtitle="Browse the QuickBites menu, adjust quantities with the inline controls, and place your order from the cart sidebar."
      title={`Welcome back, ${user.name.split(" ")[0]}`}
      user={user}
    >
      {feedback.message ? <Alert severity={feedback.severity}>{feedback.message}</Alert> : null}

      <Grid container spacing={3}>
        <Grid size={{ md: 8, xs: 12 }}>
          <Paper
            elevation={0}
            sx={{
              border: "1px solid rgba(31, 57, 47, 0.12)",
              borderRadius: 5,
              p: { xs: 2.25, md: 3 },
            }}
          >
            <Stack spacing={2.5}>
              <Box>
                <Typography sx={{ color: "primary.main", fontWeight: 800, mb: 0.5 }} variant="h5">
                  Our Menu
                </Typography>
                <Typography sx={{ color: "text.secondary" }}>
                  Choose from today&apos;s freshly prepared sandwiches and wraps.
                </Typography>
              </Box>

              <Stack direction={{ md: "row", xs: "column" }} spacing={1.5}>
                <TextField
                  fullWidth
                  inputProps={{ "aria-label": "Search menu" }}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Search sandwiches or wraps"
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <SearchRounded color="action" />
                        </InputAdornment>
                      ),
                    },
                  }}
                  value={searchQuery}
                />
                <Button
                  disabled={!searchQuery}
                  onClick={() => setSearchQuery("")}
                  sx={{ minWidth: { md: 116 } }}
                  variant="outlined"
                >
                  Clear
                </Button>
              </Stack>

              {isLoading ? (
                <Stack sx={{ alignItems: "center", py: 8 }} spacing={2}>
                  <CircularProgress />
                  <Typography sx={{ color: "text.secondary" }}>
                    Loading today&apos;s menu...
                  </Typography>
                </Stack>
              ) : null}

              {!isLoading && products.length === 0 ? (
                <Alert severity="info">No menu items are available right now. Please check back soon.</Alert>
              ) : null}

              {!isLoading && products.length > 0 && filteredProducts.length === 0 ? (
                <Alert severity="info">
                  No menu items match “{deferredSearchQuery.trim()}”. Try another search.
                </Alert>
              ) : null}

              <Grid container spacing={2}>
                {filteredProducts.map((product) => {
                  const quantity = cart[product._id] ?? 0;

                  return (
                    <Grid key={product._id} size={{ md: 6, xs: 12 }}>
                      <Card
                        elevation={0}
                        sx={{
                          backgroundColor: "rgba(255,255,255,0.92)",
                          border: "1px solid rgba(31, 57, 47, 0.1)",
                          borderRadius: 4,
                          height: "100%",
                        }}
                      >
                        <CardContent sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
                          <ProductImage product={product} />
                          <Box>
                            <Typography sx={{ color: "primary.main", fontWeight: 800 }} variant="h6">
                              {product.name}
                            </Typography>
                            <Typography sx={{ color: "text.secondary", minHeight: 44 }}>
                              {product.description || "Freshly prepared and ready to order."}
                            </Typography>
                          </Box>
                          <Stack
                            direction="row"
                            sx={{ alignItems: "center", justifyContent: "space-between" }}
                          >
                            <Typography sx={{ color: "secondary.main", fontWeight: 800 }} variant="h6">
                              {formatCurrency(product.price)}
                            </Typography>
                            <Chip
                              label={product.available ? "Available" : "Unavailable"}
                              size="small"
                              sx={{
                                backgroundColor: product.available
                                  ? "rgba(29, 122, 77, 0.12)"
                                  : "rgba(180, 35, 24, 0.12)",
                                color: product.available ? "success.main" : "error.main",
                                fontWeight: 700,
                              }}
                            />
                          </Stack>
                          <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                            <IconButton
                              aria-label={`Decrease ${product.name} quantity`}
                              onClick={() => updateQty(product._id, -1)}
                              sx={{ border: "1px solid rgba(31, 57, 47, 0.14)" }}
                            >
                              <RemoveRounded />
                            </IconButton>
                            <Box
                              sx={{
                                border: "1px solid rgba(31, 57, 47, 0.12)",
                                borderRadius: 999,
                                minWidth: 48,
                                px: 2,
                                py: 1,
                                textAlign: "center",
                              }}
                            >
                              <Typography sx={{ fontWeight: 800 }}>{quantity}</Typography>
                            </Box>
                            <IconButton
                              aria-label={`Increase ${product.name} quantity`}
                              onClick={() => updateQty(product._id, 1)}
                              sx={{ border: "1px solid rgba(31, 57, 47, 0.14)" }}
                            >
                              <AddRounded />
                            </IconButton>
                            <Button
                              onClick={() => updateQty(product._id, 1)}
                              sx={{ ml: "auto" }}
                              variant="contained"
                            >
                              Add to cart
                            </Button>
                          </Stack>
                        </CardContent>
                      </Card>
                    </Grid>
                  );
                })}
              </Grid>
            </Stack>
          </Paper>
        </Grid>

        <Grid size={{ md: 4, xs: 12 }}>
          <Paper
            elevation={0}
            sx={{
              border: "1px solid rgba(31, 57, 47, 0.12)",
              borderRadius: 5,
              p: { xs: 2.25, md: 3 },
              position: { md: "sticky" },
              top: { md: 24 },
            }}
          >
            <Stack spacing={2}>
              <Box>
                <Typography sx={{ color: "primary.main", fontWeight: 800, mb: 0.5 }} variant="h5">
                  Your Cart
                </Typography>
                <Typography sx={{ color: "text.secondary" }}>
                  Review your selections, adjust quantities, and checkout when you&apos;re ready.
                </Typography>
              </Box>

              {cartItems.length === 0 ? (
                <Alert severity="info">Your cart is empty. Add items from the menu.</Alert>
              ) : (
                <Stack divider={<Divider flexItem />} spacing={0.5}>
                  {cartItems.map((item) => (
                    <Stack key={item._id} spacing={1} sx={{ py: 1 }}>
                      <Stack
                        direction="row"
                        spacing={1}
                        sx={{ alignItems: "center", justifyContent: "space-between" }}
                      >
                        <Box>
                          <Typography sx={{ fontWeight: 800 }}>{item.name}</Typography>
                          <Typography sx={{ color: "text.secondary", fontSize: "0.88rem" }}>
                            {item.quantity} x {formatCurrency(item.price)}
                          </Typography>
                        </Box>
                        <Typography sx={{ fontWeight: 800 }}>
                          {formatCurrency(item.subtotal)}
                        </Typography>
                      </Stack>
                      <Stack direction="row" spacing={0.75} sx={{ alignItems: "center" }}>
                        <IconButton
                          aria-label={`Decrease ${item.name} quantity in cart`}
                          onClick={() => updateQty(item._id, -1)}
                          size="small"
                          sx={{ border: "1px solid rgba(31, 57, 47, 0.14)" }}
                        >
                          <RemoveRounded fontSize="small" />
                        </IconButton>
                        <Box
                          sx={{
                            border: "1px solid rgba(31, 57, 47, 0.12)",
                            borderRadius: 999,
                            minWidth: 40,
                            px: 1.5,
                            py: 0.5,
                            textAlign: "center",
                          }}
                        >
                          <Typography sx={{ fontWeight: 800 }}>{item.quantity}</Typography>
                        </Box>
                        <IconButton
                          aria-label={`Increase ${item.name} quantity in cart`}
                          onClick={() => updateQty(item._id, 1)}
                          size="small"
                          sx={{ border: "1px solid rgba(31, 57, 47, 0.14)" }}
                        >
                          <AddRounded fontSize="small" />
                        </IconButton>
                        <Button
                          aria-label={`Remove ${item.name} from cart`}
                          onClick={() => removeItem(item._id)}
                          size="small"
                          startIcon={<DeleteOutlineRounded />}
                          sx={{ ml: "auto" }}
                          variant="text"
                        >
                          Remove
                        </Button>
                      </Stack>
                    </Stack>
                  ))}
                </Stack>
              )}

              <Divider />

              <Stack direction="row" sx={{ justifyContent: "space-between" }}>
                <Typography sx={{ fontWeight: 800 }}>Total</Typography>
                <Typography sx={{ color: "secondary.main", fontWeight: 900 }} variant="h6">
                  {formatCurrency(cartTotal)}
                </Typography>
              </Stack>

              <Button
                disabled={cartItems.length === 0 || isSubmitting}
                fullWidth
                onClick={handleCheckout}
                size="large"
                variant="contained"
              >
                {isSubmitting ? "Submitting order..." : "Checkout & Pay"}
              </Button>

              <Button
                disabled={cartItems.length === 0}
                fullWidth
                onClick={clearCart}
                startIcon={<DeleteSweepRounded />}
                variant="outlined"
              >
                Clear Cart
              </Button>
            </Stack>
          </Paper>
        </Grid>
      </Grid>

      <Paper
        elevation={0}
        sx={{
          border: "1px solid rgba(31, 57, 47, 0.12)",
          borderRadius: 5,
          p: { xs: 2.25, md: 3 },
        }}
      >
        <Stack spacing={2.25}>
          <Box>
            <Typography sx={{ color: "primary.main", fontWeight: 800, mb: 0.5 }} variant="h5">
              Recent Orders
            </Typography>
            <Typography sx={{ color: "text.secondary" }}>
              Keep track of your latest purchases and order status in one place.
            </Typography>
          </Box>

          {ordersError ? <Alert severity="error">{ordersError}</Alert> : null}

          {isOrdersLoading ? (
            <Stack sx={{ alignItems: "center", py: 5 }} spacing={2}>
              <CircularProgress size={28} />
              <Typography sx={{ color: "text.secondary" }}>Loading your recent orders...</Typography>
            </Stack>
          ) : null}

          {!isOrdersLoading && !ordersError && orders.length === 0 ? (
            <Alert severity="info">You haven&apos;t placed any orders yet.</Alert>
          ) : null}

          {!isOrdersLoading && orders.length > 0 ? (
            <Stack divider={<Divider flexItem />} spacing={0.25}>
              {orders.slice(0, 5).map((order) => {
                const statusTone = getStatusTone(order.status);

                return (
                  <Stack
                    direction={{ md: "row", xs: "column" }}
                    key={order._id}
                    spacing={1.5}
                    sx={{
                      alignItems: { md: "center", xs: "flex-start" },
                      justifyContent: "space-between",
                      py: 1.5,
                    }}
                  >
                    <Stack direction="row" spacing={1.5} sx={{ alignItems: "flex-start", flex: 1 }}>
                      <Box
                        sx={{
                          alignItems: "center",
                          backgroundColor: "rgba(31, 57, 47, 0.06)",
                          borderRadius: 3,
                          color: "primary.main",
                          display: "flex",
                          justifyContent: "center",
                          p: 1.1,
                        }}
                      >
                        <ReceiptLongRounded />
                      </Box>
                      <Box>
                        <Stack direction="row" spacing={1} sx={{ alignItems: "center", flexWrap: "wrap", mb: 0.4 }}>
                          <Typography sx={{ fontWeight: 800 }}>
                            Order #{String(order._id).slice(-5)}
                          </Typography>
                          <Chip
                            label={order.status}
                            size="small"
                            sx={{
                              ...statusTone,
                              fontWeight: 700,
                              textTransform: "capitalize",
                            }}
                          />
                        </Stack>
                        <Typography sx={{ color: "text.secondary" }}>
                          {order.items
                            .map((item) => `${item.name} x${item.quantity}`)
                            .join(", ")}
                        </Typography>
                        <Typography sx={{ color: "text.secondary", fontSize: "0.88rem", mt: 0.5 }}>
                          {formatDateTime(order.createdAt)}
                        </Typography>
                      </Box>
                    </Stack>
                    <Typography sx={{ color: "secondary.main", fontWeight: 900 }} variant="h6">
                      {formatCurrency(order.total)}
                    </Typography>
                  </Stack>
                );
              })}
            </Stack>
          ) : null}
        </Stack>
      </Paper>
    </AuthenticatedShell>
  );
}

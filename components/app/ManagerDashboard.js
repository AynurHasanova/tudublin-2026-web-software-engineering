"use client";

import { startTransition, useEffect, useState } from "react";

import AssessmentRounded from "@mui/icons-material/AssessmentRounded";
import LocalShippingRounded from "@mui/icons-material/LocalShippingRounded";
import MonetizationOnRounded from "@mui/icons-material/MonetizationOnRounded";
import QueryStatsRounded from "@mui/icons-material/QueryStatsRounded";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Chip from "@mui/material/Chip";
import CircularProgress from "@mui/material/CircularProgress";
import FormControl from "@mui/material/FormControl";
import Grid from "@mui/material/Grid";
import MenuItem from "@mui/material/MenuItem";
import Paper from "@mui/material/Paper";
import Select from "@mui/material/Select";
import Stack from "@mui/material/Stack";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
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

const statusOptions = ["placed", "preparing", "delivered", "cancelled"];

function StatCard({ icon, label, tone, value }) {
  return (
    <Card
      elevation={0}
      sx={{
        backgroundColor: "rgba(255,255,255,0.92)",
        border: "1px solid rgba(31, 57, 47, 0.1)",
        borderRadius: 4,
        height: "100%",
      }}
    >
      <CardContent>
        <Stack spacing={1.4}>
          <Box
            sx={{
              alignItems: "center",
              backgroundColor: tone,
              borderRadius: 3,
              color: "primary.main",
              display: "inline-flex",
              justifyContent: "center",
              p: 1.2,
              width: "fit-content",
            }}
          >
            {icon}
          </Box>
          <Typography sx={{ color: "text.secondary", fontWeight: 800, letterSpacing: "0.08em", textTransform: "uppercase" }}>
            {label}
          </Typography>
          <Typography sx={{ color: "primary.main", fontWeight: 900 }} variant="h4">
            {value}
          </Typography>
        </Stack>
      </CardContent>
    </Card>
  );
}

export default function ManagerDashboard({ user }) {
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [feedback, setFeedback] = useState({ message: "", severity: "success" });
  const [error, setError] = useState("");
  const [updatingOrderId, setUpdatingOrderId] = useState("");

  useEffect(() => {
    let active = true;

    async function loadOrders() {
      try {
        setIsLoading(true);
        const response = await fetch("/api/manager/orders");
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data?.message || "Unable to load orders");
        }

        if (active) {
          setError("");
          setOrders(data);
        }
      } catch (requestError) {
        if (active) {
          setError(requestError.message || "Unable to load orders");
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    loadOrders();

    return () => {
      active = false;
    };
  }, []);

  async function handleStatusChange(orderId, nextStatus) {
    const previousOrders = orders;
    const previousOrder = orders.find((order) => order._id === orderId);

    if (!previousOrder || previousOrder.status === nextStatus) {
      return;
    }

    setFeedback({ message: "", severity: "success" });
    setUpdatingOrderId(orderId);

    // Apply the next status immediately so the table feels responsive during the network round-trip.
    startTransition(() => {
      setOrders((currentOrders) =>
        currentOrders.map((order) =>
          order._id === orderId ? { ...order, status: nextStatus } : order
        )
      );
    });

    try {
      const response = await fetch(`/api/manager/orders/${orderId}`, {
        body: JSON.stringify({ status: nextStatus }),
        headers: {
          "Content-Type": "application/json",
        },
        method: "PATCH",
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(data?.message || "Unable to update order status");
      }

      setOrders((currentOrders) =>
        currentOrders.map((order) => (order._id === orderId ? data : order))
      );
      setFeedback({
        message: `Order #${String(orderId).slice(-5)} marked as ${nextStatus}.`,
        severity: "success",
      });
    } catch (requestError) {
      setOrders(previousOrders);
      setFeedback({
        message: requestError.message || "Unable to update order status",
        severity: "error",
      });
    } finally {
      setUpdatingOrderId("");
    }
  }

  const totalOrders = orders.length;
  const totalRevenue = orders.reduce((sum, order) => sum + Number(order.total || 0), 0);
  const avgOrderValue = totalOrders ? totalRevenue / totalOrders : 0;

  return (
    <AuthenticatedShell
      accent="manager"
      footerText="QuickBites Sandwich Delivery — Manager View"
      headerBadge={
        <Chip
          color="primary"
          icon={<AssessmentRounded />}
          label="Orders Overview"
          sx={{ fontWeight: 800 }}
          variant="outlined"
        />
      }
      subtitle="Review all submitted orders, monitor total revenue, and track average order value from the manager reporting view."
      title={`Operations Dashboard for ${user.name.split(" ")[0]}`}
      user={user}
    >
      {feedback.message ? <Alert severity={feedback.severity}>{feedback.message}</Alert> : null}
      {error ? <Alert severity="error">{error}</Alert> : null}

      <Grid container spacing={2.25}>
        <Grid size={{ md: 4, xs: 12 }}>
          <StatCard
            icon={<LocalShippingRounded />}
            label="Total Orders"
            tone="rgba(54, 116, 181, 0.12)"
            value={totalOrders}
          />
        </Grid>
        <Grid size={{ md: 4, xs: 12 }}>
          <StatCard
            icon={<MonetizationOnRounded />}
            label="Total Revenue"
            tone="rgba(217, 119, 6, 0.14)"
            value={formatCurrency(totalRevenue)}
          />
        </Grid>
        <Grid size={{ md: 4, xs: 12 }}>
          <StatCard
            icon={<QueryStatsRounded />}
            label="Avg. Order Value"
            tone="rgba(29, 122, 77, 0.12)"
            value={formatCurrency(avgOrderValue)}
          />
        </Grid>
      </Grid>

      <Paper
        elevation={0}
        sx={{
          border: "1px solid rgba(31, 57, 47, 0.12)",
          borderRadius: 5,
          overflow: "hidden",
        }}
      >
        <Box
          sx={{
            backgroundColor: "rgba(31, 57, 47, 0.04)",
            borderBottom: "1px solid rgba(31, 57, 47, 0.1)",
            px: { xs: 2.25, md: 3 },
            py: 2.25,
          }}
        >
          <Typography sx={{ color: "primary.main", fontWeight: 800 }} variant="h5">
            All Orders Placed
          </Typography>
          <Typography sx={{ color: "text.secondary", mt: 0.5 }}>
            Review the latest customer orders and track totals across the business.
          </Typography>
        </Box>

        {isLoading ? (
          <Stack sx={{ alignItems: "center", py: 8 }} spacing={2}>
            <CircularProgress />
            <Typography sx={{ color: "text.secondary" }}>Loading orders...</Typography>
          </Stack>
        ) : null}

        {!isLoading && !error && orders.length === 0 ? (
          <Box sx={{ p: 3 }}>
            <Alert severity="info">No orders have been placed yet.</Alert>
          </Box>
        ) : null}

        {!isLoading && orders.length > 0 ? (
          <TableContainer>
            <Table sx={{ minWidth: 760 }}>
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontWeight: 800 }}>Order ID</TableCell>
                  <TableCell sx={{ fontWeight: 800 }}>Customer Name</TableCell>
                  <TableCell sx={{ fontWeight: 800 }}>Items Ordered</TableCell>
                  <TableCell sx={{ fontWeight: 800 }}>Status</TableCell>
                  <TableCell sx={{ fontWeight: 800 }}>Order Total</TableCell>
                  <TableCell sx={{ fontWeight: 800 }}>Date & Time</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {orders.map((order) => (
                  <TableRow hover key={order._id}>
                    <TableCell>#{String(order._id).slice(-5)}</TableCell>
                    <TableCell>{order.userId?.name || order.userId?.email || "Unknown user"}</TableCell>
                    <TableCell>
                      {order.items.map((item) => `${item.name} x${item.quantity}`).join(", ")}
                    </TableCell>
                    <TableCell>
                      <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                        <Chip
                          label={order.status}
                          size="small"
                          sx={{
                            ...getStatusTone(order.status),
                            fontWeight: 700,
                            minWidth: 90,
                            textTransform: "capitalize",
                          }}
                        />
                        <FormControl size="small" sx={{ minWidth: 140 }}>
                          <Select
                            disabled={updatingOrderId === order._id}
                            inputProps={{
                              "aria-label": `Status for order ${String(order._id).slice(-5)}`,
                            }}
                            onChange={(event) => handleStatusChange(order._id, event.target.value)}
                            value={order.status}
                          >
                            {statusOptions.map((status) => (
                              <MenuItem key={status} value={status}>
                                {status.charAt(0).toUpperCase() + status.slice(1)}
                              </MenuItem>
                            ))}
                          </Select>
                        </FormControl>
                        {updatingOrderId === order._id ? <CircularProgress size={18} /> : null}
                      </Stack>
                    </TableCell>
                    <TableCell sx={{ fontWeight: 800 }}>
                      {formatCurrency(order.total)}
                    </TableCell>
                    <TableCell>{formatDateTime(order.createdAt)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        ) : null}
      </Paper>
    </AuthenticatedShell>
  );
}

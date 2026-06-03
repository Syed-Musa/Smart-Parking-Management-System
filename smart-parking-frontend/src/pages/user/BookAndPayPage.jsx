import { useState } from "react";
import { Link } from "react-router-dom";
import { Car, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { PaymentButton } from "@/components/payment/PaymentButton";
import { TicketCard } from "@/components/payment/TicketCard";
import { useMyVehicles } from "@/hooks/useMyVehicles";
import { useRazorpay } from "@/hooks/useRazorpay";
import { initiatePayment } from "@/services/paymentService";
import { getApiErrorMessage } from "@/utils/apiError";
import { emitParkingSync } from "@/utils/parkingSync";
import { normalizeVehicleNumber } from "@/utils/ticketValidation";
import { Button } from "@/components/ui/button";

export function BookAndPayPage() {
  const { vehicles, isLoading: vehiclesLoading } = useMyVehicles();
  const { openCheckout } = useRazorpay();
  const [vehicleNumber, setVehicleNumber] = useState("");
  const [paidTicket, setPaidTicket] = useState(null);
  const [isPaying, setIsPaying] = useState(false);
  const [error, setError] = useState(null);

  const handleBookAndPay = async () => {
    const plate = normalizeVehicleNumber(vehicleNumber);
    if (!plate) {
      setError("Select or enter a vehicle number");
      return;
    }

    setIsPaying(true);
    setError(null);
    setPaidTicket(null);

    try {
      const order = await initiatePayment(plate);
      const ticket = await openCheckout({
        ...order,
        vehicleNumber: plate,
        onSuccess: (t) => {
          setPaidTicket(t);
          emitParkingSync();
          toast.success("Payment verified — your QR pass is ready");
        },
        onDismiss: () => {
          toast.info("Payment cancelled · slot released");
        },
        onFailure: (msg) => {
          setError(msg);
          toast.error(msg ?? "Payment failed");
        },
      });
      if (ticket) setPaidTicket(ticket);
    } catch (err) {
      const message = getApiErrorMessage(err, "Could not start payment");
      setError(message);
      toast.error(message);
    } finally {
      setIsPaying(false);
    }
  };

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="Book & Pay"
        description="Reserve a bay and pay the entry fee with Razorpay. Your QR pass appears after payment is verified."
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="glass-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Car className="h-5 w-5 text-primary" />
              Choose vehicle
            </CardTitle>
            <CardDescription>
              Vehicles must be registered under{" "}
              <Link to="/user/vehicles" className="text-primary underline-offset-2 hover:underline">
                My Vehicles
              </Link>{" "}
              first.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {vehiclesLoading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
              </div>
            ) : vehicles?.length ? (
              <div className="space-y-2">
                <Label htmlFor="vehicle-select">Registered vehicle</Label>
                <select
                  id="vehicle-select"
                  value={vehicleNumber}
                  onChange={(e) => setVehicleNumber(e.target.value)}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm font-mono uppercase ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <option value="">Select plate number</option>
                  {vehicles.map((v) => (
                    <option key={v.vehicleNumber} value={v.vehicleNumber}>
                      {v.vehicleNumber}
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <p className="rounded-lg border border-dashed border-border/60 bg-muted/20 p-4 text-sm text-muted-foreground">
                No vehicles yet.{" "}
                <Link to="/user/vehicles" className="font-medium text-primary hover:underline">
                  Add a vehicle
                </Link>{" "}
                to continue.
              </p>
            )}

            {error && (
              <p className="text-sm text-destructive" role="alert">
                {error}
              </p>
            )}

            <PaymentButton
              onClick={handleBookAndPay}
              isLoading={isPaying}
              disabled={!vehicleNumber || vehiclesLoading}
              label="Book & Pay"
            />

            <Button variant="ghost" size="sm" className="w-full" asChild>
              <Link to="/user/tickets">View my tickets</Link>
            </Button>
          </CardContent>
        </Card>

        {paidTicket ? (
          <TicketCard ticket={paidTicket} />
        ) : (
          <Card className="flex min-h-[280px] items-center justify-center border-dashed">
            <CardContent className="py-12 text-center text-muted-foreground">
              <p>Your paid pass and QR code appear here after successful payment</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

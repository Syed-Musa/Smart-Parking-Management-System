import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, Car, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { MotionStagger } from "@/components/motion/MotionStagger";
import { VehicleForm } from "@/components/vehicles/VehicleForm";
import { VehicleCard } from "@/components/vehicles/VehicleCard";
import { VehiclesEmpty } from "@/components/vehicles/VehiclesEmpty";
import { VehiclesSkeleton } from "@/components/vehicles/VehiclesSkeleton";
import { useMyVehicles } from "@/hooks/useMyVehicles";
import { cn } from "@/utils/cn";

export function MyVehiclesPage() {
  const {
    vehicles,
    error,
    isLoading,
    isValidating,
    refresh,
    registerVehicle,
  } = useMyVehicles();

  if (isLoading && vehicles.length === 0) {
    return <VehiclesSkeleton />;
  }

  if (error && vehicles.length === 0) {
    return (
      <div
        className="flex min-h-[50vh] flex-col items-center justify-center gap-4 px-4 text-center"
        role="alert"
      >
        <AlertCircle className="h-12 w-12 text-destructive" aria-hidden />
        <h2 className="text-lg font-semibold text-destructive">{error}</h2>
        <p className="max-w-md text-sm text-muted-foreground">
          Sign in and ensure the API is running. Vehicles load from{" "}
          <code className="rounded bg-muted px-1.5 py-0.5 text-xs">
            GET /vehicle/myVehicles
          </code>
          .
        </p>
        <Button onClick={refresh}>Retry</Button>
      </div>
    );
  }

  return (
    <MotionStagger className="space-y-6">
      <motion.header
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between"
      >
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            My vehicles
          </h1>
          <p className="mt-1 max-w-xl text-sm text-muted-foreground">
            Register and manage vehicles linked to your account for parking
            sessions and tickets.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="gap-2 shrink-0"
          onClick={refresh}
          disabled={isValidating}
        >
          <RefreshCw
            className={cn("h-4 w-4", isValidating && "animate-spin")}
            aria-hidden
          />
          Refresh
        </Button>
      </motion.header>

      {error && vehicles.length > 0 && (
        <Card className="border-destructive/40 bg-destructive/5" role="alert">
          <CardContent className="flex flex-wrap items-center justify-between gap-3 p-4 text-sm">
            <p className="text-destructive">{error}</p>
            <Button variant="outline" size="sm" onClick={refresh}>
              Retry
            </Button>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,380px)_1fr]">
        <VehicleForm
          onSubmit={registerVehicle}
          isLoading={isValidating}
        />

        <section aria-label="Registered vehicles">
          <div className="mb-4 flex items-center gap-2">
            <Car className="h-5 w-5 text-primary" aria-hidden />
            <h2 className="text-lg font-semibold">
              Registered vehicles
              <span className="ml-2 text-sm font-normal text-muted-foreground">
                ({vehicles.length})
              </span>
            </h2>
          </div>

          {vehicles.length === 0 ? (
            <VehiclesEmpty />
          ) : (
            <motion.div
              layout
              className="grid gap-4 sm:grid-cols-2 xl:grid-cols-2 2xl:grid-cols-3"
            >
              <AnimatePresence mode="popLayout">
                {vehicles.map((vehicle, index) => (
                  <VehicleCard
                    key={vehicle.id ?? vehicle.vehicleNumber}
                    vehicle={vehicle}
                    index={index}
                  />
                ))}
              </AnimatePresence>
            </motion.div>
          )}
        </section>
      </div>
    </MotionStagger>
  );
}

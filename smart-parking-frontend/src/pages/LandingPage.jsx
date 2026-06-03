import { Link } from "react-router-dom";
import { ArrowRight, Car, MapPin, QrCode, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const features = [
  {
    icon: MapPin,
    title: "Live slot monitoring",
    description: "See occupied and free bays across the facility in real time.",
  },
  {
    icon: QrCode,
    title: "Digital tickets",
    description: "QR-based entry and exit validation with instant status updates.",
  },
  {
    icon: Car,
    title: "Vehicle profiles",
    description: "Users save vehicles once and book faster every visit.",
  },
  {
    icon: Shield,
    title: "Role-based access",
    description: "Separate admin and user experiences secured with JWT.",
  },
];

export function LandingPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 lg:px-8 lg:py-24">
      <section className="mx-auto max-w-3xl text-center">
        <p className="mb-4 inline-flex items-center rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
          Smart City · Final Year Project
        </p>
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
          Parking management built for{" "}
          <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            modern campuses
          </span>
        </h1>
        <p className="mt-6 text-lg text-muted-foreground">
          A production-quality dashboard for admins and a streamlined portal for
          drivers — slots, bookings, tickets, and analytics in one place.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Button size="lg" asChild>
            <Link to="/register">
              Get started <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
          <Button size="lg" variant="outline" asChild>
            <Link to="/login">Sign in</Link>
          </Button>
        </div>
      </section>

      <section className="mt-20 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {features.map(({ icon: Icon, title, description }) => (
          <Card key={title} className="transition-transform hover:-translate-y-0.5">
            <CardHeader>
              <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-primary/15 text-primary">
                <Icon className="h-5 w-5" />
              </div>
              <CardTitle className="text-base">{title}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">{description}</p>
            </CardContent>
          </Card>
        ))}
      </section>
    </div>
  );
}

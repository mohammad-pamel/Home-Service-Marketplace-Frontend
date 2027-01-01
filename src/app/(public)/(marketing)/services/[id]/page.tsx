
"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  MapPin,
  ShieldCheck,
  Star,
  Wrench,
} from "lucide-react";

import { usePublicServiceDetails } from "@/hooks/public.hook";

interface Provider {
  userId: string;
  bio?: string | null;
  experienceYears: number;
  isVerified: boolean;
  rating?: number | null;
  totalReviews: number;
  totalJobs: number;
  serviceArea?: string | null;
}

interface ServiceProvider {
  provider: Provider;
}

interface Category {
  id: string;
  name: string;
  description?: string | null;
}

interface Service {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  basePrice: number | string;
  durationMinutes: number;
  isActive: boolean;
  category: Category;
  providers?: ServiceProvider[];
}

export default function ServiceDetailsPage() {
  const params = useParams();
  const serviceId = params.id as string;

  const { data, isLoading, isError } =
    usePublicServiceDetails(serviceId);

  const service = data?.data as Service | undefined;

  const providers = service?.providers ?? [];

  const formatDuration = (minutes: number) => {
    if (minutes < 60) return `${minutes} minutes`;

    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;

    return remainingMinutes
      ? `${hours} hr ${remainingMinutes} min`
      : `${hours} hour${hours > 1 ? "s" : ""}`;
  };

  if (isLoading) {
    return (
      <>

        <main className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="animate-pulse space-y-6">
            <div className="h-8 w-48 rounded bg-gray-200 dark:bg-muted" />
            <div className="h-64 rounded-2xl bg-gray-200 dark:bg-muted" />
            <div className="h-8 w-2/3 rounded bg-gray-200 dark:bg-muted" />
            <div className="h-5 w-full rounded bg-gray-200 dark:bg-muted" />
            <div className="h-5 w-3/4 rounded bg-gray-200 dark:bg-muted" />
          </div>
        </main>
      </>
    );
  }

  if (isError || !service) {
    return (
      <>

        <main className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
          <Wrench className="mb-4 h-14 w-14 text-gray-300" />

          <h1 className="text-2xl font-bold text-gray-900 dark:text-foreground">
            Service Not Found
          </h1>

          <p className="mt-2 text-gray-500 dark:text-muted-foreground">
            This service may have been removed or is unavailable.
          </p>

          <Link
            href="/services"
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-green-600 px-6 py-3 font-semibold text-white transition hover:bg-green-700"
          >
            <ArrowLeft size={18} />
            Browse Services
          </Link>
        </main>
      </>
    );
  }

  return (
    <>

      <main className="min-h-screen bg-gray-50 dark:bg-background">

        <section className="border-b bg-white dark:bg-card">
          <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-center gap-2 text-sm text-gray-500 dark:text-muted-foreground">
              <Link href="/" className="hover:text-green-600 dark:hover:text-green-400">
                Home
              </Link>

              <span>/</span>

              <Link href="/services" className="hover:text-green-600 dark:hover:text-green-400">
                Services
              </Link>

              <span>/</span>

              <span className="font-medium text-green-700 dark:text-green-400">
                {service.name}
              </span>
            </div>
          </div>
        </section>

        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <Link
            href="/services"
            className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-gray-600 dark:text-muted-foreground transition hover:text-green-600 dark:hover:text-green-400"
          >
            <ArrowLeft size={18} />
            Back to Services
          </Link>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">

            <div className="space-y-8 lg:col-span-2">

              <section className="rounded-2xl border border-gray-100 dark:border-border bg-white dark:bg-card p-6 shadow-sm sm:p-8">
                <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-green-50 dark:bg-green-500/15">
                  <Wrench className="h-8 w-8 text-green-600 dark:text-green-400" />
                </div>

                <span className="inline-block rounded-full bg-green-50 dark:bg-green-500/15 px-4 py-1.5 text-sm font-semibold text-green-700 dark:text-green-400">
                  {service.category?.name ?? "General Service"}
                </span>

                <h1 className="mt-4 text-3xl font-bold tracking-tight text-gray-900 dark:text-foreground sm:text-4xl">
                  {service.name}
                </h1>

                <p className="mt-4 leading-7 text-gray-600 dark:text-muted-foreground">
                  {service.description ||
                    "Professional home service provided by experienced service providers."}
                </p>

                <div className="mt-7 grid grid-cols-1 gap-4 border-t pt-6 sm:grid-cols-2">
                  <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-green-50 dark:bg-green-500/15 p-3">
                      <Clock className="h-5 w-5 text-green-600 dark:text-green-400" />
                    </div>

                    <div>
                      <p className="text-sm text-gray-500 dark:text-muted-foreground">
                        Estimated Duration
                      </p>
                      <p className="font-semibold text-gray-900 dark:text-foreground">
                        {formatDuration(service.durationMinutes)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-green-50 dark:bg-green-500/15 p-3">
                      <ShieldCheck className="h-5 w-5 text-green-600 dark:text-green-400" />
                    </div>

                    <div>
                      <p className="text-sm text-gray-500 dark:text-muted-foreground">
                        Service Availability
                      </p>
                      <p className="font-semibold text-green-700 dark:text-green-400">
                        {service.isActive ? "Available" : "Unavailable"}
                      </p>
                    </div>
                  </div>
                </div>
              </section>

              <section className="rounded-2xl border border-gray-100 dark:border-border bg-white dark:bg-card p-6 shadow-sm sm:p-8">
                <h2 className="text-xl font-bold text-gray-900 dark:text-foreground">
                  About This Service
                </h2>

                <p className="mt-4 leading-8 text-gray-600 dark:text-muted-foreground">
                  {service.description ||
                    `${service.name} is one of our home services. You can request this service through our marketplace and get connected with an available service provider.`}
                </p>

                <div className="mt-6 space-y-3">
                  {[
                    "Professional service providers",
                    "Convenient service request process",
                    "Transparent starting price",
                    "Customer support",
                  ].map((item) => (
                    <div key={item} className="flex items-center gap-3">
                      <CheckCircle2 className="h-5 w-5 shrink-0 text-green-600 dark:text-green-400" />
                      <span className="text-gray-600 dark:text-muted-foreground">{item}</span>
                    </div>
                  ))}
                </div>
              </section>

              <section className="rounded-2xl border border-gray-100 dark:border-border bg-white dark:bg-card p-6 shadow-sm sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-bold text-gray-900 dark:text-foreground">
                      Service Providers
                    </h2>

                    <p className="mt-1 text-sm text-gray-500 dark:text-muted-foreground">
                      Professionals associated with this service
                    </p>
                  </div>

                  <span className="rounded-full bg-green-50 dark:bg-green-500/15 px-3 py-1 text-sm font-semibold text-green-700 dark:text-green-400">
                    {providers.length} Provider
                    {providers.length !== 1 ? "s" : ""}
                  </span>
                </div>

                {providers.length > 0 ? (
                  <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {providers.map(({ provider }) => (
                      <div
                        key={provider.userId}
                        className="rounded-xl border border-gray-100 dark:border-border p-5 transition hover:border-green-200 dark:hover:border-green-800"
                      >
                        <div className="flex items-center gap-3">
                          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-100 dark:bg-green-500/20 text-lg font-bold text-green-700 dark:text-green-400">
                            P
                          </div>

                          <div className="min-w-0">
                            <h3 className="font-semibold text-gray-900 dark:text-foreground">
                              Service Provider
                            </h3>

                            {provider.isVerified && (
                              <span className="flex items-center gap-1 text-xs font-medium text-green-600 dark:text-green-400">
                                <ShieldCheck size={13} />
                                Verified Provider
                              </span>
                            )}
                          </div>
                        </div>

                        {provider.bio && (
                          <p className="mt-4 line-clamp-3 text-sm leading-6 text-gray-600 dark:text-muted-foreground">
                            {provider.bio}
                          </p>
                        )}

                        <div className="mt-4 space-y-2 text-sm text-gray-600 dark:text-muted-foreground">
                          <p>
                            <strong>Experience:</strong>{" "}
                            {provider.experienceYears} years
                          </p>

                          <p className="flex items-center gap-1">
                            <Star
                              size={15}
                              className="fill-yellow-400 text-yellow-400"
                            />
                            <strong>
                              {Number(provider.rating ?? 0).toFixed(1)}
                            </strong>
                            <span>
                              ({provider.totalReviews} reviews)
                            </span>
                          </p>

                          <p>
                            <strong>Completed Jobs:</strong>{" "}
                            {provider.totalJobs}
                          </p>

                          {provider.serviceArea && (
                            <p className="flex items-center gap-1">
                              <MapPin size={15} />
                              {provider.serviceArea}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="mt-6 rounded-xl bg-gray-50 dark:bg-muted/30 px-5 py-8 text-center">
                    <Wrench className="mx-auto h-9 w-9 text-gray-300" />

                    <p className="mt-3 font-medium text-gray-700 dark:text-foreground">
                      No providers are listed yet
                    </p>

                    <p className="mt-1 text-sm text-gray-500 dark:text-muted-foreground">
                      You can still submit a service request.
                    </p>
                  </div>
                )}
              </section>
            </div>

            <aside className="lg:col-span-1">
              <div className="sticky top-24 rounded-2xl border border-gray-100 dark:border-border bg-white dark:bg-card p-6 shadow-sm">
                <p className="text-sm font-medium text-gray-500 dark:text-muted-foreground">
                  Starting Price
                </p>

                <p className="mt-2 text-3xl font-bold text-green-700 dark:text-green-400">
                  ৳{Number(service.basePrice).toLocaleString("en-BD")}
                </p>

                <p className="mt-2 text-sm leading-6 text-gray-500 dark:text-muted-foreground">
                  Final cost may vary depending on your service requirements.
                </p>

                <div className="my-6 border-t" />

                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm text-gray-500 dark:text-muted-foreground">Category</span>
                    <span className="text-right text-sm font-semibold text-gray-900 dark:text-foreground">
                      {service.category?.name ?? "General"}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm text-gray-500 dark:text-muted-foreground">Duration</span>
                    <span className="text-right text-sm font-semibold text-gray-900 dark:text-foreground">
                      {formatDuration(service.durationMinutes)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm text-gray-500 dark:text-muted-foreground">Providers</span>
                    <span className="text-sm font-semibold text-gray-900 dark:text-foreground">
                      {providers.length}
                    </span>
                  </div>
                </div>

                {service.isActive ? (
                  <Link

                    href={`/customer/create-request`}
                    className="mt-7 flex w-full items-center justify-center gap-2 rounded-lg bg-green-600 px-5 py-3.5 font-semibold text-white transition hover:bg-green-700"
                  >
                    Request This Service
                    <ArrowRight size={18} />
                  </Link>
                ) : (
                  <button
                    type="button"
                    disabled
                    className="mt-7 w-full cursor-not-allowed rounded-lg bg-gray-300 dark:bg-muted px-5 py-3.5 font-semibold text-gray-600 dark:text-muted-foreground"
                  >
                    Currently Unavailable
                  </button>
                )}

                <p className="mt-4 text-center text-xs leading-5 text-gray-500 dark:text-muted-foreground">
                  You can review your service requirements before confirming
                  your request.
                </p>
              </div>
            </aside>
          </div>
        </div>
      </main>
    </>
  );
}
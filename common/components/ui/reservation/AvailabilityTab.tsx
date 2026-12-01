"use client";

import { Suspense } from "react";
import { UseFormReturn } from "react-hook-form";

import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/shadcn/components/tabs";
import { FormField, FormItem, FormMessage } from "@/shadcn/components/form";
import { Hours } from "@/common/types/hour.types";
import { ReservationFormValues } from "@/common/types/reservation-form.types";
import HourSkeleton from "@/common/components/skeletons/HourSkeleton";
import AvailableHours from "./AvailableHours";

// Las pestañas se ven desde el inicio; solo la rejilla de horas espera a la
// respuesta (skeleton). `hoursKey` (día-comensales) reinicia el `Suspense`
// para no mostrar horas antiguas.
export default function AvailabilityTab({
  form,
  hoursPromise,
  hoursKey,
}: {
  form: UseFormReturn<ReservationFormValues>;
  hoursPromise: Promise<Hours>;
  hoursKey: string;
}) {
  return (
    <FormField
      control={form.control}
      name="startTime"
      render={({ field }) => {
        const handleHour = (hour: string, location: "INSIDE" | "OUTSIDE") => {
          field.onChange(hour);
          form.setValue("location", location);
        };

        return (
          <FormItem className="gap-0">
            <Tabs defaultValue="inside">
              <TabsList variant="line">
                <TabsTrigger value="inside">Interior</TabsTrigger>
                <TabsTrigger value="outside">Terraza</TabsTrigger>
              </TabsList>
              <TabsContent value="inside">
                <Suspense key={hoursKey} fallback={<HourSkeleton />}>
                  <AvailableHours
                    hoursPromise={hoursPromise}
                    location="INSIDE"
                    selectedHour={field.value}
                    selectHour={(hour) => handleHour(hour, "INSIDE")}
                  />
                </Suspense>
              </TabsContent>
              <TabsContent value="outside">
                <Suspense key={hoursKey} fallback={<HourSkeleton />}>
                  <AvailableHours
                    hoursPromise={hoursPromise}
                    location="OUTSIDE"
                    selectedHour={field.value}
                    selectHour={(hour) => handleHour(hour, "OUTSIDE")}
                  />
                </Suspense>
              </TabsContent>
            </Tabs>
            <FormMessage className="mt-3" />
          </FormItem>
        );
      }}
    />
  );
}

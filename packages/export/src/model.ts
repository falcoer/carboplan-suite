import { z } from "zod";

export const portMappingSchema = z.object({
  host: z.number().int().positive().optional(),
  container: z.number().int().positive(),
  protocol: z.enum(["tcp", "udp"]).default("tcp"),
});

export const volumeMountSchema = z.object({
  name: z.string().min(1),
  path: z.string().min(1),
  readOnly: z.boolean().default(false),
});

export const healthcheckSchema = z.object({
  command: z.string().min(1),
  interval: z.string().default("30s"),
  timeout: z.string().default("10s"),
  retries: z.number().int().positive().default(3),
});

export const serviceSchema = z.object({
  image: z.string().min(1).optional(),
  build: z.string().min(1).optional(),
  ports: z.array(portMappingSchema).default([]),
  environment: z.record(z.string()).default({}),
  volumes: z.array(volumeMountSchema).default([]),
  dependsOn: z.array(z.string().min(1)).default([]),
  networks: z.array(z.string().min(1)).default([]),
  healthcheck: healthcheckSchema.optional(),
}).refine((service) => Boolean(service.image || service.build), {
  message: "A service must define either image or build.",
});

export const architectureSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  services: z.record(serviceSchema).default({}),
  networks: z.record(z.object({}).passthrough()).default({}),
  volumes: z.record(z.object({}).passthrough()).default({}),
});

export type PortMapping = z.infer<typeof portMappingSchema>;
export type VolumeMount = z.infer<typeof volumeMountSchema>;
export type Healthcheck = z.infer<typeof healthcheckSchema>;
export type DeployableService = z.infer<typeof serviceSchema>;
export type DeployableArchitecture = z.infer<typeof architectureSchema>;

export function parseArchitecture(input: unknown): DeployableArchitecture {
  return architectureSchema.parse(input);
}

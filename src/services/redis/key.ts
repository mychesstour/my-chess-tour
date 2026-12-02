const ENVIRONMENTS = ["development", "staging", "production"] as const;
type Environment = (typeof ENVIRONMENTS)[number];

function isEnvironment(value: string | undefined): value is Environment {
  return ENVIRONMENTS.includes(value as Environment);
}

const environment = process.env.NEXT_PUBLIC_ENVIRONMENT;

if (!isEnvironment(environment)) {
  throw new Error(
    `NEXT_PUBLIC_ENVIRONMENT must be one of ${ENVIRONMENTS.join(", ")} to namespace Redis keys`,
  );
}

export function redisKey(...parts: string[]): string {
  return [environment, ...parts].join(":");
}

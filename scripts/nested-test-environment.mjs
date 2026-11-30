/** A spawned Node test runner must not inherit the outer test worker identity. */
export function nestedTestEnvironment(env=process.env){
 const clean={...env};
 delete clean.NODE_TEST_CONTEXT;
 // npm may propagate a test-runner IPC channel or coverage control via environment.
 // Retain ordinary runtime configuration and coverage output; never mutate caller env.
 return clean;
}

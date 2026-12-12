import { z } from 'zod'

// These mirror validators/userschemas.js and validators/productschemas.js in the backend,
// so users see the same rules before the request is ever sent.

export const passwordRules = [
  { test: (v) => v.length >= 8 && v.length <= 72, label: '8–72 characters' },
  { test: (v) => /[a-z]/.test(v), label: 'A lowercase letter' },
  { test: (v) => /[A-Z]/.test(v), label: 'An uppercase letter' },
  { test: (v) => /[0-9]/.test(v), label: 'A number' },
]

export const signupSchema = z.object({
  username: z
    .string()
    .trim()
    .min(3, 'Username must be at least 3 characters')
    .max(30, 'Username must be at most 30 characters')
    .regex(/^[a-zA-Z0-9_]+$/, 'Use only letters, numbers and _'),
  email: z.string().trim().toLowerCase().pipe(z.email('Enter a valid email address')),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(72, 'Password must be at most 72 characters')
    .regex(/[a-z]/, 'Add a lowercase letter')
    .regex(/[A-Z]/, 'Add an uppercase letter')
    .regex(/[0-9]/, 'Add a number'),
  role: z.enum(['buyer', 'seller'], 'Choose buyer or seller'),
})

export const signinSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email('Enter a valid email address')),
  password: z.string().min(1, 'Enter your password').max(72),
})

export const productSchema = z.object({
  title: z.string().trim().min(1, 'Add a title').max(200, 'Keep the title under 200 characters'),
  price: z.number('Enter a price').nonnegative('Price cannot be negative'),
  image: z.string().trim().min(1, 'Add an image URL').max(2048),
})

export const bulkSchema = z
  .array(productSchema)
  .min(1, 'Add at least one product')
  .max(100, 'You can import at most 100 products at once')

// react-hook-form resolver for a zod schema (avoids an extra dependency)
export function zodResolver(schema) {
  return async (values) => {
    const result = schema.safeParse(values)
    if (result.success) return { values: result.data, errors: {} }
    const errors = {}
    for (const issue of result.error.issues) {
      const key = issue.path.join('.')
      if (!errors[key]) errors[key] = { type: issue.code, message: issue.message }
    }
    return { values: {}, errors }
  }
}

// map backend `errors` array onto form fields
export function applyServerErrors(apiError, setError) {
  let applied = false
  for (const e of apiError.errors || []) {
    if (e.location === 'body' && e.path) {
      setError(e.path, { type: 'server', message: e.message })
      applied = true
    }
  }
  return applied
}

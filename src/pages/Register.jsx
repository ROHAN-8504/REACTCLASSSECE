import { useForm, useWatch } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import AuthShell from './AuthShell'
import Field from '../components/Field'
import SlowServerHint from '../components/SlowServerHint'
import { authApi } from '../lib/api'
import { applyServerErrors, passwordRules, signupSchema, zodResolver } from '../lib/validation'
import { useToast } from '../context/toast'

const roles = [
  { value: 'buyer', title: 'Buyer', text: 'Browse the catalog' },
  { value: 'seller', title: 'Seller', text: 'List and manage products' },
]

export default function Register() {
  const toast = useToast()
  const navigate = useNavigate()
  const {
    register,
    handleSubmit,
    control,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(signupSchema),
    defaultValues: { username: '', email: '', password: '', role: 'buyer' },
  })
  const password = useWatch({ control, name: 'password' }) ?? ''
  const role = useWatch({ control, name: 'role' })

  const onSubmit = async (values) => {
    try {
      const res = await authApi.register(values)
      toast(`${res.msg || 'Account created'}. Log in to continue.`)
      navigate('/login', { state: { email: values.email } })
    } catch (err) {
      if (!applyServerErrors(err, setError)) setError('root', { message: err.message })
    }
  }

  return (
    <AuthShell
      title="Create an account"
      subtitle="Join as a buyer to browse, or as a seller to list your own products."
      footer={<>Already have an account? <Link to="/login" className="link link-primary font-medium">Log in</Link></>}
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
        <fieldset>
          <legend className="mb-1.5 text-sm font-medium">I want to</legend>
          <div className="grid grid-cols-2 gap-2">
            {roles.map((r) => (
              <label
                key={r.value}
                className={`cursor-pointer rounded-field border p-3 transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-primary ${
                  role === r.value ? 'border-primary bg-primary/8' : 'border-base-300 hover:border-base-content/30'
                }`}
              >
                <input type="radio" value={r.value} className="sr-only" {...register('role')} />
                <span className="block font-semibold">{r.title}</span>
                <span className="block text-xs text-base-content/60">{r.text}</span>
              </label>
            ))}
          </div>
          {errors.role && <p className="mt-1.5 text-sm text-error">{errors.role.message}</p>}
        </fieldset>

        <Field label="Username" id="username" error={errors.username?.message} hint="3–30 characters: letters, numbers and _">
          <input id="username" autoComplete="username" className={`input w-full ${errors.username ? 'input-error' : ''}`} {...register('username')} />
        </Field>
        <Field label="Email" id="email" error={errors.email?.message}>
          <input id="email" type="email" autoComplete="email" className={`input w-full ${errors.email ? 'input-error' : ''}`} {...register('email')} />
        </Field>
        <Field label="Password" id="password" error={errors.password?.message}>
          <input id="password" type="password" autoComplete="new-password" className={`input w-full ${errors.password ? 'input-error' : ''}`} {...register('password')} />
        </Field>
        <ul className="grid grid-cols-2 gap-x-3 gap-y-1 text-xs" aria-label="Password requirements">
          {passwordRules.map((rule) => {
            const ok = rule.test(password)
            return (
              <li key={rule.label} className={`flex items-center gap-1.5 ${ok ? 'text-success' : 'text-base-content/50'}`}>
                <span aria-hidden="true">{ok ? '✓' : '○'}</span>
                {rule.label}
              </li>
            )
          })}
        </ul>

        {errors.root && <div role="alert" className="alert alert-error alert-soft text-sm">{errors.root.message}</div>}
        <button type="submit" className="btn btn-primary mt-2" disabled={isSubmitting}>
          {isSubmitting && <span className="loading loading-spinner loading-sm" />}
          Create account
        </button>
        <SlowServerHint active={isSubmitting} />
      </form>
    </AuthShell>
  )
}

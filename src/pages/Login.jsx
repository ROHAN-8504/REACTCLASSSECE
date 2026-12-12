import { useForm } from 'react-hook-form'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import AuthShell from './AuthShell'
import Field from '../components/Field'
import SlowServerHint from '../components/SlowServerHint'
import { authApi } from '../lib/api'
import { applyServerErrors, signinSchema, zodResolver } from '../lib/validation'
import { useAuth } from '../context/auth'
import { useToast } from '../context/toast'

export default function Login() {
  const { login } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(signinSchema), defaultValues: { email: location.state?.email ?? '' } })

  const onSubmit = async (values) => {
    try {
      const { token } = await authApi.login(values)
      login(token)
      toast('Logged in')
      navigate(location.state?.from || '/products', { replace: true })
    } catch (err) {
      if (!applyServerErrors(err, setError)) setError('root', { message: err.message })
    }
  }

  return (
    <AuthShell
      title="Log in"
      subtitle="Welcome back. Pick up where you left off."
      footer={<>New here? <Link to="/register" className="link link-primary font-medium">Create an account</Link></>}
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
        <Field label="Email" id="email" error={errors.email?.message}>
          <input id="email" type="email" autoComplete="email" className={`input w-full ${errors.email ? 'input-error' : ''}`} {...register('email')} />
        </Field>
        <Field label="Password" id="password" error={errors.password?.message}>
          <input id="password" type="password" autoComplete="current-password" className={`input w-full ${errors.password ? 'input-error' : ''}`} {...register('password')} />
        </Field>
        {errors.root && <div role="alert" className="alert alert-error alert-soft text-sm">{errors.root.message}</div>}
        <button type="submit" className="btn btn-primary mt-2" disabled={isSubmitting}>
          {isSubmitting && <span className="loading loading-spinner loading-sm" />}
          Log in
        </button>
        <SlowServerHint active={isSubmitting} />
      </form>
    </AuthShell>
  )
}

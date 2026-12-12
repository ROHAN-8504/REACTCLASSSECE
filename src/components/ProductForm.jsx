import { useForm, useWatch } from 'react-hook-form'
import Field from './Field'
import ProductImage from './ProductImage'
import { applyServerErrors, productSchema, zodResolver } from '../lib/validation'

// Used for both "Add product" and "Edit product".
// On edit, only the changed fields are sent (PATCH /product/:id rejects empty bodies).
export default function ProductForm({ initial, onSubmit, onCancel, submitLabel }) {
  const {
    register,
    handleSubmit,
    control,
    setError,
    formState: { errors, isSubmitting, dirtyFields },
  } = useForm({
    resolver: zodResolver(productSchema),
    defaultValues: {
      title: initial?.title ?? '',
      price: initial?.price ?? '',
      image: initial?.image ?? '',
    },
  })
  const image = useWatch({ control, name: 'image' })

  const submit = async (values) => {
    const payload = initial
      ? Object.fromEntries(Object.entries(values).filter(([k]) => dirtyFields[k]))
      : values
    if (initial && Object.keys(payload).length === 0) {
      onCancel()
      return
    }
    try {
      await onSubmit(payload)
    } catch (err) {
      if (!applyServerErrors(err, setError)) setError('root', { message: err.message })
    }
  }

  return (
    <form onSubmit={handleSubmit(submit)} noValidate className="grid gap-5 sm:grid-cols-[1fr_10rem]">
      <div className="flex flex-col gap-4">
        <Field label="Title" id="title" error={errors.title?.message}>
          <input id="title" className={`input w-full ${errors.title ? 'input-error' : ''}`} placeholder="e.g. Brass desk lamp" {...register('title')} />
        </Field>
        <Field label="Price (₹)" id="price" error={errors.price?.message}>
          <input
            id="price"
            type="number"
            step="0.01"
            min="0"
            inputMode="decimal"
            className={`input w-full font-mono ${errors.price ? 'input-error' : ''}`}
            placeholder="1499"
            {...register('price', { setValueAs: (v) => (v === '' || v == null ? undefined : Number(v)) })}
          />
        </Field>
        <Field label="Image URL" id="image" error={errors.image?.message} hint="Paste a link to a photo of the product.">
          <input id="image" type="url" className={`input w-full ${errors.image ? 'input-error' : ''}`} placeholder="https://…" {...register('image')} />
        </Field>
      </div>

      <div className="hidden sm:block">
        <p className="mb-1.5 text-sm font-medium">Preview</p>
        <ProductImage src={image} alt="Image preview" className="aspect-square w-full rounded-box border border-base-300" />
      </div>

      {errors.root && <div role="alert" className="alert alert-error alert-soft sm:col-span-2 text-sm">{errors.root.message}</div>}

      <div className="flex justify-end gap-2 sm:col-span-2">
        <button type="button" onClick={onCancel} className="btn btn-ghost">Cancel</button>
        <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
          {isSubmitting && <span className="loading loading-spinner loading-sm" />}
          {submitLabel}
        </button>
      </div>
    </form>
  )
}

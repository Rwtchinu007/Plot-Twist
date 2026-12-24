import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { ArrowRight } from 'lucide-react'
import { useProduct } from '../hooks/useProduct'
import { MAX_PHOTOS, photoTypes, pickPhotos } from '../photos'
import { getErrorMessage } from '../../Shared/getErrorMessage'
import Field from '../../Shared/Components/Field'
import { formatPrice } from '../../Shared/formatPrice'
import ShootSheet from '../components/ShootSheet'

const currencies = [ 'INR', 'USD', 'EUR', 'GBP' ]

const CreateProduct = () => {
    const { handleCreateProduct } = useProduct()
    const navigate = useNavigate()

    const [ form, setForm ] = useState({ title: '', description: '', priceAmount: '', priceCurrency: 'INR' })
    const [ photos, setPhotos ] = useState([]) // { file, url }, the first one is the cover
    const [ photoMessage, setPhotoMessage ] = useState('')
    const [ isSaving, setIsSaving ] = useState(false)
    const [ error, setError ] = useState('')
    const fileRef = useRef(null)

    // Frees the previews when leaving the page
    const previews = useRef([])
    useEffect(() => () => previews.current.forEach(url => URL.revokeObjectURL(url)), [])

    const fieldProps = (name) => ({
        name,
        required: true,
        disabled: isSaving,
        value: form[ name ],
        onChange: (e) => setForm({ ...form, [ name ]: e.target.value }),
    })

    const addPhotos = (files) => {
        const { added, message } = pickPhotos(files, photos.length)
        const newPhotos = added.map(file => ({ file, url: URL.createObjectURL(file) }))
        previews.current.push(...newPhotos.map(photo => photo.url))
        setPhotos([ ...photos, ...newPhotos ])
        setPhotoMessage(message)
    }

    const removePhoto = (photo) => {
        setPhotos(photos.filter(other => other !== photo))
        setPhotoMessage('')
    }

    const makeCover = (photo) => {
        setPhotos([ photo, ...photos.filter(other => other !== photo) ])
        setPhotoMessage('')
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setIsSaving(true)
        setError('')

        const data = new FormData()
        Object.entries(form).forEach(([ name, value ]) => data.append(name, value.trim()))
        photos.forEach(photo => data.append('images', photo.file))

        try {
            const product = await handleCreateProduct(data)
            navigate(`/seller/product/${product._id}`, { replace: true }) // colours and sizes are added there
        } catch (error) {
            setError(getErrorMessage(error, 'Could not publish this piece. Please try again.'))
            setIsSaving(false)
        }
    }

    // What the button is still waiting for, in the order of the form
    const missing = [
        !form.title.trim() && 'a title',
        !(Number(form.priceAmount) > 0) && 'a price',
        !form.description.trim() && 'a description',
    ].filter(Boolean)

    return (
        <main className="min-h-[75vh] bg-porcelain px-4 pb-16 pt-6 font-sans text-obsidian sm:px-6 lg:pb-20 lg:pt-8">
            <form onSubmit={handleSubmit} className="gap-x-16 lg:grid lg:grid-cols-[auto_minmax(0,1fr)] xl:gap-x-24">

                {/* On laptops the sheet is as tall as the screen allows: its shape is 10 wide by 9 high */}
                <div className="lg:sticky lg:top-24 lg:w-[min(56vw,calc((100svh-9rem)*1.11))] lg:self-start">
                    <ShootSheet
                        photos={photos}
                        onPickFiles={() => fileRef.current.click()}
                        onDropFiles={addPhotos}
                        onMakeCover={makeCover}
                        onRemove={removePhoto}
                        disabled={isSaving}
                    />
                    <input
                        ref={fileRef} type="file" multiple accept={photoTypes.join(',')} aria-label="Photos" className="hidden"
                        onChange={(e) => { addPhotos(e.target.files); e.target.value = '' }}
                    />
                    <p role="status" className={`mt-3 flex justify-between gap-4 text-xs ${photoMessage ? 'text-burgundy' : 'text-ash'}`}>
                        <span>{photoMessage || 'JPG, PNG, WebP or AVIF, up to 5 MB each'}</span>
                        <span className="shrink-0 tabular-nums">{photos.length} of {MAX_PHOTOS}</span>
                    </p>
                </div>

                <div className="mt-10 flex max-w-xl flex-col lg:mt-0">
                    <Link to="/seller/dashboard" className="self-start text-[13px] text-ash underline underline-offset-4 hover:text-burgundy">Your pieces</Link>
                    <h1 className="mt-4 font-display text-[2.5rem] leading-[1.05] tracking-[-0.02em] sm:text-5xl xl:text-6xl">
                        Meet the main <em className="text-burgundy">character</em>
                    </h1>

                    <div className="mt-9 space-y-7 lg:mt-11">
                        {/* Typed in the same serif the product page uses. It grows with long titles, but stays one line of text */}
                        <Field
                            as="textarea" rows={1} label="Title" placeholder="Name your piece" maxLength={120}
                            inputClassName="h-auto! resize-none py-2 font-display text-3xl! leading-tight tracking-[-0.01em] [field-sizing:content]"
                            onKeyDown={(e) => e.key === 'Enter' && e.preventDefault()}
                            {...fieldProps('title')}
                            onChange={(e) => setForm({ ...form, title: e.target.value.replace(/\n/g, ' ') })}
                        />
                        <div className="flex items-end gap-6">
                            <Field
                                label="Price" type="number" min="1" step="0.01" inputMode="decimal" placeholder="1499" className="flex-1"
                                inputClassName="h-13! text-2xl! tabular-nums [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
                                {...fieldProps('priceAmount')}
                            />
                            <select aria-label="Currency" {...fieldProps('priceCurrency')} className="h-13 w-24 cursor-pointer border-b border-obsidian/25 bg-transparent text-base outline-none transition-colors focus:border-obsidian">
                                {currencies.map(currency => <option key={currency}>{currency}</option>)}
                            </select>
                        </div>
                        <Field
                            as="textarea" rows={2} label="Description" placeholder="What makes it hit? The fabric, the fit, the feel."
                            inputClassName="h-auto! min-h-20 resize-none py-3 text-base! leading-relaxed [field-sizing:content]"
                            {...fieldProps('description')}
                        />
                    </div>

                    <div className="mt-9">
                        {error && <p role="alert" className="mb-4 text-[13px] text-burgundy">{error}</p>}
                        <button type="submit" disabled={isSaving} className="group flex h-14 w-full cursor-pointer items-center justify-between bg-obsidian px-5 text-sm font-medium text-porcelain transition-colors duration-500 hover:bg-burgundy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-obsidian disabled:cursor-default disabled:bg-obsidian/40">
                            {isSaving ? 'Dropping…' : 'Drop it in the shop'}
                            <span className="flex items-center gap-4">
                                {Number(form.priceAmount) > 0 && <span className="font-normal tabular-nums">{formatPrice(Number(form.priceAmount), form.priceCurrency)}</span>}
                                <ArrowRight size={18} strokeWidth={1.25} className="transition-transform duration-500 ease-out group-hover:translate-x-1" />
                            </span>
                        </button>
                        <p className="mt-3 text-xs text-ash">
                            {missing.length > 0 ? `Still needs ${missing.join(', ').replace(/, ([^,]*)$/, ' and $1')}.` : 'Publishes to the shop. Colors, sizes and stock come next.'}
                        </p>
                    </div>
                </div>
            </form>
        </main>
    )
}

export default CreateProduct

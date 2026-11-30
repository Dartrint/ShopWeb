import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react'
import './App.css'

type Language = 'vi' | 'en'
type Category = 'ceramics' | 'paper' | 'home'
type Screen = 'shop' | 'detail' | 'cart' | 'account' | 'admin' | 'checkout' | 'confirmation'
type LocalizedText = { vi: string; en: string }

type Product = {
  id: string
  sku: string
  name: LocalizedText
  description: LocalizedText
  alt: LocalizedText
  category: Category
  price: number
  stock: number
  image: string
  published: boolean
  featured?: boolean
}

type CartLine = { productId: string; quantity: number }
type Profile = { name: string; email: string }
type ProductDraft = {
  nameVi: string
  nameEn: string
  descriptionVi: string
  descriptionEn: string
  category: Category
  price: string
  stock: string
  image: string
  published: boolean
}

const starterProducts: Product[] = [
  {
    id: 'sand-glaze-set',
    sku: '001',
    name: { vi: 'Bộ đĩa men cát', en: 'Sand-glaze plate set' },
    description: {
      vi: 'Bộ đĩa gốm với lớp men xanh dịu, dùng trong bữa ăn hằng ngày.',
      en: 'A set of ceramic plates in a quiet blue glaze for everyday meals.',
    },
    alt: { vi: 'Những chiếc đĩa gốm men xanh xếp chồng trên bàn gỗ', en: 'Blue glazed ceramic plates stacked on a wooden table' },
    category: 'ceramics',
    price: 390000,
    stock: 5,
    image: '/products/sand-glaze-plates.jpg',
    published: true,
    featured: true,
  },
  {
    id: 'clay-cup',
    sku: '002',
    name: { vi: 'Cốc đất ấm', en: 'Warm-earth cup' },
    description: {
      vi: 'Chiếc cốc nhỏ với sắc đất dịu, dùng cho cà phê hoặc trà mỗi ngày.',
      en: 'A small, softly toned cup for everyday coffee or tea.',
    },
    alt: { vi: 'Những chiếc cốc gốm màu đất đặt cạnh nhau', en: 'Earth-toned ceramic cups arranged together' },
    category: 'ceramics',
    price: 180000,
    stock: 8,
    image: '/products/clay-cup.jpg',
    published: true,
  },
  {
    id: 'cloud-notebook',
    sku: '003',
    name: { vi: 'Sổ kẻ mây', en: 'Cloud-line notebook' },
    description: {
      vi: 'Một cuốn sổ giấy cho danh sách việc nhỏ, phác thảo và những ý nghĩ thoáng qua.',
      en: 'A paper notebook for small lists, sketches, and passing thoughts.',
    },
    alt: { vi: 'Cuốn sổ mở trên bàn gỗ cùng bút máy và kính', en: 'An open notebook with a pen and glasses on a wooden desk' },
    category: 'paper',
    price: 95000,
    stock: 12,
    image: '/products/notebook.jpg',
    published: true,
  },
  {
    id: 'morning-lamp',
    sku: '004',
    name: { vi: 'Đèn sàn góc nhà', en: 'Corner floor lamp' },
    description: {
      vi: 'Một chiếc đèn dáng mảnh cho góc đọc sách hoặc khoảng nghỉ trong nhà.',
      en: 'A slim floor lamp for a reading corner or a quiet place to pause.',
    },
    alt: { vi: 'Đèn sàn màu đen trong căn phòng sáng với ghế ngồi', en: 'A black floor lamp in a bright room with lounge chairs' },
    category: 'home',
    price: 640000,
    stock: 3,
    image: '/products/corner-floor-lamp.jpg',
    published: true,
  },
  {
    id: 'smoke-vessels',
    sku: '005',
    name: { vi: 'Bình gốm khói', en: 'Smoke-glaze vessels' },
    description: {
      vi: 'Những dáng bình gốm trầm màu, trưng bày riêng hoặc cùng một nhành khô.',
      en: 'Quietly toned ceramic vessels, displayed alone or with a dried stem.',
    },
    alt: { vi: 'Ba chiếc bình gốm men xám trên nền tối', en: 'Three gray glazed ceramic vessels against a dark background' },
    category: 'ceramics',
    price: 220000,
    stock: 6,
    image: '/products/smoke-vessels.jpg',
    published: true,
  },
]

const messages = {
  vi: {
    brand: 'NẾP / STUDIO',
    brandNote: 'Đồ vật nhỏ, dùng mỗi ngày',
    shop: 'Cửa hàng',
    categories: 'Danh mục',
    search: 'Tìm một món đồ',
    account: 'Tài khoản',
    owner: 'Quản lý shop',
    bag: 'Giỏ hàng',
    bagCount: 'món',
    dispatch: 'Bản gửi số 01 · Danh mục mẫu',
    headline: 'Đồ nhỏ, dùng mỗi ngày.',
    intro: 'Một vài vật dụng giản dị cho những góc quen thuộc trong nhà.',
    demoNote: 'Nội dung và sản phẩm trên trang này chỉ dùng để minh họa.',
    featureLabel: 'Món được chọn',
    itemLabel: 'Mã món',
    featuredTag: 'Có sẵn trong shop mẫu',
    viewItem: 'Xem món đồ',
    addToBag: 'Thêm vào giỏ',
    added: 'Đã thêm vào giỏ.',
    catalog: 'Các món trong shop',
    catalogIntro: 'Tìm theo tên hoặc chọn một dòng sản phẩm.',
    all: 'Tất cả',
    ceramics: 'Gốm',
    paper: 'Giấy',
    home: 'Đồ dùng',
    results: 'kết quả',
    noResults: 'Chưa tìm thấy món phù hợp. Hãy thử từ khóa khác.',
    details: 'Thông tin món đồ',
    stock: 'Còn',
    unavailable: 'Tạm hết hàng',
    backToShop: 'Quay lại cửa hàng',
    demoBanner: 'Shop demo · Checkout không thu tiền',
    cartTitle: 'Giỏ hàng của bạn',
    emptyCart: 'Giỏ hàng đang trống.',
    browseShop: 'Xem các món trong shop',
    quantity: 'Số lượng',
    remove: 'Bỏ món này khỏi giỏ',
    subtotal: 'Tạm tính',
    continueCheckout: 'Tiếp tục đặt hàng thử',
    checkoutTitle: 'Đặt hàng minh họa',
    checkoutNote: 'Đây là luồng thử nghiệm; không có khoản thanh toán nào được thực hiện.',
    fullName: 'Tên của bạn',
    email: 'Email',
    address: 'Địa chỉ nhận hàng (minh họa)',
    placeOrder: 'Hoàn tất đơn hàng thử',
    confirmationTitle: 'Đơn hàng thử đã được ghi nhận',
    confirmationText: 'Đơn hàng minh họa đã hoàn tất trên thiết bị này. Không có thanh toán hoặc giao hàng thật.',
    orderReference: 'Mã tham chiếu',
    returnHome: 'Về cửa hàng',
    accountTitle: 'Tài khoản demo',
    signIn: 'Đăng nhập',
    register: 'Tạo tài khoản',
    name: 'Tên hiển thị',
    password: 'Mật khẩu',
    passwordNote: 'Mật khẩu chỉ dùng cho biểu mẫu demo và không được lưu.',
    submitAccount: 'Tiếp tục',
    ownerDemo: 'Mở quản lý shop demo',
    signedInAs: 'Đang dùng phiên demo với',
    signOut: 'Đăng xuất',
    ownerTitle: 'Quản lý sản phẩm',
    ownerNote: 'Thay đổi được lưu trong trình duyệt này; đây chưa phải hệ thống nhiều người dùng.',
    addProduct: 'Thêm sản phẩm',
    editProduct: 'Chỉnh sửa',
    saveProduct: 'Lưu sản phẩm',
    cancel: 'Hủy',
    productNameVi: 'Tên sản phẩm · Tiếng Việt',
    productNameEn: 'Tên sản phẩm · English',
    descriptionVi: 'Mô tả · Tiếng Việt',
    descriptionEn: 'Mô tả · English',
    price: 'Giá (VND)',
    stockCount: 'Số lượng tồn mẫu',
    category: 'Danh mục',
    imageUrl: 'Đường dẫn ảnh (tùy chọn)',
    published: 'Đang hiển thị trong shop',
    status: 'Trạng thái',
    visible: 'Đang bán',
    hidden: 'Ẩn',
    actions: 'Thao tác',
    delete: 'Xóa',
    emptyProducts: 'Chưa có sản phẩm. Thêm món đầu tiên để bắt đầu.',
    invalidProduct: 'Hãy nhập tên ở cả hai ngôn ngữ, giá hợp lệ và số lượng không âm.',
    invalidImage: 'Ảnh cần dùng đường dẫn tương đối hoặc URL HTTPS.',
    language: 'Ngôn ngữ',
    footerNote: 'Một shop nhỏ, được quản lý trực tiếp bởi người bán.',
    editOwner: 'Chỉnh sửa danh mục',
    openShop: 'Xem cửa hàng',
    tryAgain: 'Thử lại',
    emailRequired: 'Vui lòng nhập email hợp lệ.',
    formRequired: 'Vui lòng điền đầy đủ các trường bắt buộc.',
  },
  en: {
    brand: 'NẾP / STUDIO',
    brandNote: 'Small objects for everyday use',
    shop: 'Shop',
    categories: 'Categories',
    search: 'Find an object',
    account: 'Account',
    owner: 'Manage shop',
    bag: 'Bag',
    bagCount: 'items',
    dispatch: 'Dispatch no. 01 · Sample catalog',
    headline: 'Small things, every day.',
    intro: 'A few quiet objects for the familiar corners of home.',
    demoNote: 'Products and copy on this page are illustrative samples.',
    featureLabel: 'Selected object',
    itemLabel: 'Item no.',
    featuredTag: 'Available in sample shop',
    viewItem: 'View object',
    addToBag: 'Add to bag',
    added: 'Added to your bag.',
    catalog: 'Objects in the shop',
    catalogIntro: 'Search by name or choose a line of objects.',
    all: 'All objects',
    ceramics: 'Ceramics',
    paper: 'Paper',
    home: 'Home',
    results: 'results',
    noResults: 'No matching objects. Try another search.',
    details: 'Object details',
    stock: 'In stock',
    unavailable: 'Temporarily unavailable',
    backToShop: 'Back to shop',
    demoBanner: 'Sample shop · Checkout does not charge',
    cartTitle: 'Your bag',
    emptyCart: 'Your bag is empty.',
    browseShop: 'Browse the shop',
    quantity: 'Quantity',
    remove: 'Remove this item',
    subtotal: 'Subtotal',
    continueCheckout: 'Continue to sample checkout',
    checkoutTitle: 'Sample checkout',
    checkoutNote: 'This is a demo flow; no payment will be taken.',
    fullName: 'Your name',
    email: 'Email',
    address: 'Delivery address (sample)',
    placeOrder: 'Complete sample order',
    confirmationTitle: 'Sample order received',
    confirmationText: 'The sample order was completed in this browser. No real payment or delivery was made.',
    orderReference: 'Reference',
    returnHome: 'Return to shop',
    accountTitle: 'Demo account',
    signIn: 'Sign in',
    register: 'Create account',
    name: 'Display name',
    password: 'Password',
    passwordNote: 'Password is used for this demo form only and is not stored.',
    submitAccount: 'Continue',
    ownerDemo: 'Open demo shop manager',
    signedInAs: 'Using a demo session as',
    signOut: 'Sign out',
    ownerTitle: 'Product management',
    ownerNote: 'Changes are saved in this browser; this is not a multi-user system.',
    addProduct: 'Add product',
    editProduct: 'Edit',
    saveProduct: 'Save product',
    cancel: 'Cancel',
    productNameVi: 'Product name · Vietnamese',
    productNameEn: 'Product name · English',
    descriptionVi: 'Description · Vietnamese',
    descriptionEn: 'Description · English',
    price: 'Price (VND)',
    stockCount: 'Sample stock count',
    category: 'Category',
    imageUrl: 'Image URL (optional)',
    published: 'Visible in the shop',
    status: 'Status',
    visible: 'Published',
    hidden: 'Hidden',
    actions: 'Actions',
    delete: 'Delete',
    emptyProducts: 'No products yet. Add the first object to begin.',
    invalidProduct: 'Enter a name in both languages, a valid price, and a non-negative stock count.',
    invalidImage: 'Use a relative image path or an HTTPS URL.',
    language: 'Language',
    footerNote: 'A small shop, managed directly by its owner.',
    editOwner: 'Edit catalog',
    openShop: 'View shop',
    tryAgain: 'Try again',
    emailRequired: 'Enter a valid email address.',
    formRequired: 'Complete all required fields.',
  },
} as const

const categoryNames: Record<Category, { vi: string; en: string }> = {
  ceramics: { vi: 'Gốm', en: 'Ceramics' },
  paper: { vi: 'Giấy', en: 'Paper' },
  home: { vi: 'Đồ dùng', en: 'Home' },
}

const emptyDraft: ProductDraft = {
  nameVi: '',
  nameEn: '',
  descriptionVi: '',
  descriptionEn: '',
  category: 'ceramics',
  price: '',
  stock: '',
  image: '',
  published: true,
}

function isCategory(value: string): value is Category {
  return value === 'ceramics' || value === 'paper' || value === 'home'
}

function isLocalizedText(value: unknown): value is LocalizedText {
  if (!value || typeof value !== 'object') return false
  const text = value as Record<string, unknown>
  return typeof text.vi === 'string' && typeof text.en === 'string'
}

function isProductArray(value: unknown): value is Product[] {
  return Array.isArray(value) && value.every((item) => {
    if (!item || typeof item !== 'object') return false
    const product = item as Record<string, unknown>
    return (
      typeof product.id === 'string' &&
      typeof product.sku === 'string' &&
      isLocalizedText(product.name) &&
      isLocalizedText(product.description) &&
      isLocalizedText(product.alt) &&
      ['ceramics', 'paper', 'home'].includes(String(product.category)) &&
      typeof product.price === 'number' &&
      typeof product.stock === 'number' &&
      typeof product.image === 'string' &&
      typeof product.published === 'boolean'
    )
  })
}

function isCartArray(value: unknown): value is CartLine[] {
  return Array.isArray(value) && value.every((item) =>
    item &&
    typeof item.productId === 'string' &&
    Number.isInteger(item.quantity) &&
    item.quantity > 0
  )
}

function readStored<T>(key: string, fallback: T, isValid: (value: unknown) => value is T): T {
  const saved = window.localStorage.getItem(key)
  if (!saved) return fallback

  try {
    const value: unknown = JSON.parse(saved)
    if (isValid(value)) return value
    throw new Error(`Stored value for ${key} has an unexpected shape`)
  } catch (error) {
    console.error(`Could not read ${key} from local storage`, error)
    return fallback
  }
}

function Icon({ name }: { name: 'search' | 'bag' | 'user' | 'arrow' | 'plus' | 'minus' | 'close' | 'edit' | 'trash' }) {
  const paths: Record<typeof name, ReactNode> = {
    search: <><circle cx="10.8" cy="10.8" r="6.3" /><path d="m15.5 15.5 4 4" /></>,
    bag: <><path d="M5 8h14l1 12H4L5 8Z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></>,
    user: <><circle cx="12" cy="8" r="3.2" /><path d="M5.2 20a6.8 6.8 0 0 1 13.6 0" /></>,
    arrow: <><path d="M4 12h15" /><path d="m13 5 7 7-7 7" /></>,
    plus: <><path d="M12 5v14M5 12h14" /></>,
    minus: <path d="M5 12h14" />,
    close: <><path d="m6 6 12 12M18 6 6 18" /></>,
    edit: <><path d="m4 16.5-.8 4.3 4.3-.8L19 8.5 15.5 5 4 16.5Z" /><path d="m13.5 7 3.5 3.5" /></>,
    trash: <><path d="M4 7h16M9 7V4h6v3m3 0-1 13H7L6 7m3 4v5m6-5v5" /></>,
  }

  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      {paths[name]}
    </svg>
  )
}

function App() {
  const [language, setLanguage] = useState<Language>(() =>
    window.localStorage.getItem('nep-shop-language') === 'en' ? 'en' : 'vi'
  )
  const [products, setProducts] = useState<Product[]>(() =>
    readStored('nep-shop-products', starterProducts, isProductArray)
  )
  const [cart, setCart] = useState<CartLine[]>(() =>
    readStored('nep-shop-cart', [], isCartArray)
  )
  const [screen, setScreen] = useState<Screen>('shop')
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null)
  const [category, setCategory] = useState<Category | 'all'>('all')
  const [search, setSearch] = useState('')
  const [notice, setNotice] = useState('')
  const [profile, setProfile] = useState<Profile | null>(null)
  const [registerMode, setRegisterMode] = useState(false)
  const [editingProductId, setEditingProductId] = useState<string | null>(null)
  const [editorOpen, setEditorOpen] = useState(false)
  const [productDraft, setProductDraft] = useState<ProductDraft>(emptyDraft)
  const [productError, setProductError] = useState('')
  const [lastOrder, setLastOrder] = useState('')

  const t = messages[language]
  const publishedProducts = products.filter((product) => product.published)
  const selectedProduct = products.find((product) => product.id === selectedProductId)
  const featuredProduct = publishedProducts.find((product) => product.featured) ?? publishedProducts[0]
  const cartCount = cart.reduce((total, line) => total + line.quantity, 0)
  const cartProducts = cart.flatMap((line) => {
    const product = products.find((item) => item.id === line.productId)
    return product ? [{ product, quantity: line.quantity }] : []
  })
  const subtotal = cartProducts.reduce((total, line) => total + line.product.price * line.quantity, 0)

  const visibleProducts = useMemo(() => {
    const normalize = (value: string) => value.toLocaleLowerCase(language === 'vi' ? 'vi-VN' : 'en').normalize('NFD').replace(/\p{Diacritic}/gu, '')
    const query = normalize(search.trim())
    return products.filter((product) => {
      if (!product.published) return false
      const matchesCategory = category === 'all' || product.category === category
      const searchable = normalize(`${product.name.vi} ${product.name.en} ${product.description.vi} ${product.description.en}`)
      return matchesCategory && searchable.includes(query)
    })
  }, [category, language, products, search])

  useEffect(() => {
    document.documentElement.lang = language
  }, [language])

  useEffect(() => {
    const entries: [string, unknown][] = [
      ['nep-shop-language', language],
      ['nep-shop-products', products],
      ['nep-shop-cart', cart],
    ]

    for (const [key, value] of entries) {
      try {
        window.localStorage.setItem(key, JSON.stringify(value))
      } catch (error) {
        console.error(`Could not save ${key} to local storage`, error)
      }
    }
  }, [cart, language, products])

  function navigate(next: Screen) {
    setNotice('')
    setScreen(next)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function navigateToCategory(nextCategory: Category) {
    setCategory(nextCategory)
    setNotice('')
    setScreen('shop')
    window.requestAnimationFrame(() => {
      document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' })
    })
  }

  function toggleLanguage() {
    const nextLanguage = language === 'vi' ? 'en' : 'vi'
    setLanguage(nextLanguage)
  }

  function openProduct(product: Product) {
    setSelectedProductId(product.id)
    navigate('detail')
  }

  function addToCart(product: Product) {
    if (product.stock < 1) return
    setCart((current) => {
      const existing = current.find((line) => line.productId === product.id)
      if (existing) {
        return current.map((line) =>
          line.productId === product.id
            ? { ...line, quantity: Math.min(line.quantity + 1, product.stock) }
            : line
        )
      }
      return [...current, { productId: product.id, quantity: 1 }]
    })
    setNotice(`${product.name[language]} — ${t.added}`)
  }

  function updateQuantity(productId: string, quantity: number) {
    const product = products.find((item) => item.id === productId)
    if (!product) return
    setCart((current) => quantity < 1
      ? current.filter((line) => line.productId !== productId)
      : current.map((line) => line.productId === productId
        ? { ...line, quantity: Math.min(quantity, product.stock) }
        : line
      )
    )
  }

  function formatPrice(price: number) {
    return new Intl.NumberFormat(language === 'vi' ? 'vi-VN' : 'en-US', {
      style: 'currency',
      currency: 'VND',
      maximumFractionDigits: 0,
    }).format(price)
  }

  function submitAccount(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const name = String(formData.get('name') ?? '').trim()
    const email = String(formData.get('email') ?? '').trim()
    const password = String(formData.get('password') ?? '')

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setNotice(t.emailRequired)
      return
    }
    if (!password || (registerMode && !name)) {
      setNotice(t.formRequired)
      return
    }

    setProfile({ name: name || email.split('@')[0], email })
    setNotice('')
    navigate('shop')
  }

  function submitCheckout(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const name = String(formData.get('name') ?? '').trim()
    const email = String(formData.get('email') ?? '').trim()
    const address = String(formData.get('address') ?? '').trim()

    if (!name || !email || !address) {
      setNotice(t.formRequired)
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setNotice(t.emailRequired)
      return
    }

    setLastOrder(`NEP-${Date.now().toString().slice(-6)}`)
    setCart([])
    setNotice('')
    navigate('confirmation')
  }

  function startProductEdit(product?: Product) {
    setProductError('')
    setEditorOpen(true)
    setEditingProductId(product?.id ?? null)
    setProductDraft(product ? {
      nameVi: product.name.vi,
      nameEn: product.name.en,
      descriptionVi: product.description.vi,
      descriptionEn: product.description.en,
      category: product.category,
      price: String(product.price),
      stock: String(product.stock),
      image: product.image,
      published: product.published,
    } : emptyDraft)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function saveProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const price = Number(productDraft.price)
    const stock = Number(productDraft.stock)
    const image = productDraft.image.trim()

    if (
      !productDraft.nameVi.trim() ||
      !productDraft.nameEn.trim() ||
      !Number.isFinite(price) ||
      price < 0 ||
      !Number.isInteger(stock) ||
      stock < 0
    ) {
      setProductError(t.invalidProduct)
      return
    }

    if (image && !image.startsWith('/') && !/^https:\/\//i.test(image)) {
      setProductError(t.invalidImage)
      return
    }

    const existing = products.find((product) => product.id === editingProductId)
    const nextProduct: Product = {
      id: existing?.id ?? `sample-${Date.now()}`,
      sku: existing?.sku ?? String(Math.max(0, ...products.map((product) => Number(product.sku) || 0)) + 1).padStart(3, '0'),
      name: { vi: productDraft.nameVi.trim(), en: productDraft.nameEn.trim() },
      description: { vi: productDraft.descriptionVi.trim(), en: productDraft.descriptionEn.trim() },
      alt: {
        vi: `Ảnh minh họa cho ${productDraft.nameVi.trim()}`,
        en: `Sample image for ${productDraft.nameEn.trim()}`,
      },
      category: productDraft.category,
      price,
      stock,
      image: image || '/products/sand-glaze-plates.jpg',
      published: productDraft.published,
      featured: existing?.featured,
    }

    setProducts((current) => existing
      ? current.map((product) => product.id === existing.id ? nextProduct : product)
      : [...current, nextProduct]
    )
    setEditingProductId(null)
    setEditorOpen(false)
    setProductDraft(emptyDraft)
    setProductError('')
    setNotice('')
  }

  function handleDelete(product: Product) {
    const confirmed = window.confirm(language === 'vi'
      ? `Xóa ${product.name.vi} khỏi danh mục mẫu?`
      : `Remove ${product.name.en} from the sample catalog?`)
    if (!confirmed) return
    setProducts((current) => current.filter((item) => item.id !== product.id))
    setCart((current) => current.filter((line) => line.productId !== product.id))
    if (selectedProductId === product.id) setSelectedProductId(null)
  }

  const categories: { id: Category | 'all'; label: string }[] = [
    { id: 'all', label: t.all },
    { id: 'ceramics', label: t.ceramics },
    { id: 'paper', label: t.paper },
    { id: 'home', label: t.home },
  ]

  return (
    <div className="site-shell">
      <div className="sample-ribbon">
        <span>{t.demoBanner}</span>
        <span className="sample-ribbon__issue">NẾP — 01 / 2026</span>
      </div>

      <header className="site-header">
        <div className="header-main">
          <button className="brand-lockup" type="button" onClick={() => navigate('shop')} aria-label={t.openShop}>
            <span className="brand-lockup__name">{t.brand}</span>
            <span className="brand-lockup__note">{t.brandNote}</span>
          </button>
          <nav className="main-nav" aria-label={t.categories}>
            <button type="button" className={screen === 'shop' ? 'nav-link is-current' : 'nav-link'} onClick={() => { setCategory('all'); navigate('shop') }}>{t.shop}</button>
            <button type="button" className="nav-link" onClick={() => navigateToCategory('ceramics')}>{t.ceramics}</button>
            <button type="button" className="nav-link" onClick={() => navigateToCategory('paper')}>{t.paper}</button>
            <button type="button" className="nav-link" onClick={() => navigateToCategory('home')}>{t.home}</button>
          </nav>
          <div className="header-actions">
            <button className="language-switch" type="button" onClick={toggleLanguage} aria-label={`${t.language}: ${language === 'vi' ? 'English' : 'Tiếng Việt'}`}>
              {language === 'vi' ? 'EN' : 'VI'}
            </button>
            <button className="icon-link account-link" type="button" onClick={() => navigate('account')}>
              <Icon name="user" />
              <span>{profile?.name ?? t.account}</span>
            </button>
            <button className="icon-link bag-link" type="button" onClick={() => navigate('cart')} aria-label={`${t.bag}, ${cartCount} ${t.bagCount}`}>
              <Icon name="bag" />
              <span>{t.bag} <b>{String(cartCount).padStart(2, '0')}</b></span>
            </button>
          </div>
        </div>
        <div className="header-sub">
          <span>{t.brandNote}</span>
          <button type="button" onClick={() => navigate('admin')}>{t.owner} <Icon name="arrow" /></button>
        </div>
      </header>

      {notice && <p className="notice" role="status" aria-live="polite">{notice}</p>}

      <main className="page-main">
        {screen === 'shop' && (
          <>
            <section className="dispatch-intro">
              <div className="dispatch-intro__line">
                <p className="dispatch-meta"><span className="edition-mark" />{t.dispatch}</p>
                <p className="dispatch-meta">{String(publishedProducts.length).padStart(2, '0')} {t.results}</p>
              </div>
              <div className="dispatch-intro__body">
                <h1>{t.headline}</h1>
                <div className="dispatch-intro__aside">
                  <p>{t.intro}</p>
                  <p className="demo-copy">{t.demoNote}</p>
                </div>
              </div>
            </section>

            {featuredProduct ? (
              <section className="feature-sheet" aria-labelledby="feature-title">
                <div className="feature-margin" aria-label={`${t.itemLabel} ${featuredProduct.sku}`}>
                  <span className="feature-margin__number">{featuredProduct.sku}</span>
                  <span className="vertical-note">{t.featureLabel}</span>
                  <span className="feature-margin__mark">N / S</span>
                </div>
                <button className="feature-image" type="button" onClick={() => openProduct(featuredProduct)} aria-label={`${t.viewItem}: ${featuredProduct.name[language]}`}>
                  <img src={featuredProduct.image} alt={featuredProduct.alt[language]} />
                  <span className="image-index">{t.itemLabel} {featuredProduct.sku}</span>
                </button>
                <div className="feature-copy">
                  <p className="feature-copy__availability"><span className="availability-dot" />{featuredProduct.stock > 0 ? t.featuredTag : t.unavailable}</p>
                  <h2 id="feature-title">{featuredProduct.name[language]}</h2>
                  <p className="feature-copy__description">{featuredProduct.description[language]}</p>
                  <div className="feature-copy__bottom">
                    <span className="feature-price">{formatPrice(featuredProduct.price)}</span>
                    <button className="text-action" type="button" onClick={() => openProduct(featuredProduct)}>{t.viewItem} <Icon name="arrow" /></button>
                    <button className="primary-action" type="button" onClick={() => addToCart(featuredProduct)} disabled={featuredProduct.stock < 1}>{t.addToBag} <Icon name="arrow" /></button>
                  </div>
                  <div className="feature-reference"><span>{t.itemLabel}</span><b>NEP-{featuredProduct.sku}</b></div>
                </div>
              </section>
            ) : (
              <div className="empty-sheet"><h2>{t.emptyProducts}</h2><button className="text-action" type="button" onClick={() => navigate('admin')}>{t.ownerDemo} <Icon name="arrow" /></button></div>
            )}

            <section className="catalog-section" id="catalog">
              <div className="section-rule">
                <h2>{t.catalog}</h2>
                <p>{t.catalogIntro}</p>
              </div>
              <div className="catalog-tools">
                <label className="search-field">
                  <Icon name="search" />
                  <span className="visually-hidden">{t.search}</span>
                  <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={t.search} type="search" />
                  {search && <button type="button" onClick={() => setSearch('')} aria-label={t.tryAgain}><Icon name="close" /></button>}
                </label>
                <div className="category-tabs" aria-label={t.categories}>
                  {categories.map((item) => (
                    <button key={item.id} type="button" className={category === item.id ? 'category-tab is-active' : 'category-tab'} aria-pressed={category === item.id} onClick={() => setCategory(item.id)}>{item.label}</button>
                  ))}
                </div>
              </div>
              <p className="catalog-count">{visibleProducts.length} {t.results}</p>
              {visibleProducts.length ? (
                <div className="product-list">
                  {visibleProducts.map((product, index) => (
                    <article className={`product-entry product-entry--${index % 3}`} key={product.id}>
                      <button className="product-entry__image" type="button" onClick={() => openProduct(product)} aria-label={`${t.viewItem}: ${product.name[language]}`}>
                        <img src={product.image} alt={product.alt[language]} loading="lazy" />
                        <span className="image-index">{product.sku} / {categoryNames[product.category][language]}</span>
                      </button>
                      <div className="product-entry__info">
                        <p className="product-entry__sku">{t.itemLabel} {product.sku}</p>
                        <h3><button type="button" onClick={() => openProduct(product)}>{product.name[language]}</button></h3>
                        <p className="product-entry__description">{product.description[language]}</p>
                        <div className="product-entry__buy">
                          <span>{formatPrice(product.price)}</span>
                          <button type="button" onClick={() => addToCart(product)} disabled={product.stock < 1} aria-label={`${t.addToBag}: ${product.name[language]}`}><Icon name="plus" />{t.addToBag}</button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <p className="empty-state">{t.noResults}</p>
              )}
            </section>

            <section className="closing-note">
              <span className="closing-note__seal">N/S</span>
              <p>{t.footerNote}</p>
              <button type="button" onClick={() => navigate('admin')}>{t.editOwner} <Icon name="arrow" /></button>
            </section>
          </>
        )}

        {screen === 'detail' && selectedProduct && (
          <section className="detail-view">
            <button className="back-link" type="button" onClick={() => navigate('shop')}><Icon name="arrow" />{t.backToShop}</button>
            <div className="detail-sheet">
              <figure className="detail-image"><img src={selectedProduct.image} alt={selectedProduct.alt[language]} /></figure>
              <div className="detail-copy">
                <p className="dispatch-meta">{t.itemLabel} {selectedProduct.sku} / {categoryNames[selectedProduct.category][language]}</p>
                <h1>{selectedProduct.name[language]}</h1>
                <p className="detail-description">{selectedProduct.description[language]}</p>
                <p className="detail-stock">{selectedProduct.stock > 0 ? `${t.stock}: ${selectedProduct.stock}` : t.unavailable}</p>
                <p className="detail-price">{formatPrice(selectedProduct.price)}</p>
                <button className="primary-action" type="button" onClick={() => addToCart(selectedProduct)} disabled={selectedProduct.stock < 1}>{t.addToBag} <Icon name="arrow" /></button>
                <p className="demo-copy">{t.demoNote}</p>
              </div>
            </div>
          </section>
        )}

        {screen === 'cart' && (
          <section className="document-view">
            <div className="document-heading">
              <p className="dispatch-meta">{t.dispatch}</p>
              <h1>{t.cartTitle}</h1>
            </div>
            {cartProducts.length ? (
              <div className="cart-layout">
                <div className="cart-lines">
                  {cartProducts.map(({ product, quantity }) => (
                    <article className="cart-line" key={product.id}>
                      <img src={product.image} alt={product.alt[language]} />
                      <div className="cart-line__info">
                        <p className="product-entry__sku">{t.itemLabel} {product.sku}</p>
                        <h2>{product.name[language]}</h2>
                        <p>{formatPrice(product.price)}</p>
                        <div className="quantity-control" aria-label={`${t.quantity}: ${product.name[language]}`}>
                          <button type="button" onClick={() => updateQuantity(product.id, quantity - 1)} aria-label={t.remove}><Icon name="minus" /></button>
                          <span>{quantity}</span>
                          <button type="button" onClick={() => updateQuantity(product.id, quantity + 1)} disabled={quantity >= product.stock} aria-label={t.quantity}><Icon name="plus" /></button>
                        </div>
                      </div>
                      <button className="remove-line" type="button" onClick={() => updateQuantity(product.id, 0)} aria-label={`${t.remove}: ${product.name[language]}`}><Icon name="trash" /></button>
                    </article>
                  ))}
                </div>
                <aside className="order-slip">
                  <p className="dispatch-meta">{t.bag}</p>
                  <div className="order-slip__row"><span>{t.subtotal}</span><b>{formatPrice(subtotal)}</b></div>
                  <p className="demo-copy">{t.checkoutNote}</p>
                  <button className="primary-action" type="button" onClick={() => navigate('checkout')}>{t.continueCheckout} <Icon name="arrow" /></button>
                </aside>
              </div>
            ) : (
              <div className="empty-sheet">
                <h2>{t.emptyCart}</h2>
                <button className="text-action" type="button" onClick={() => navigate('shop')}>{t.browseShop} <Icon name="arrow" /></button>
              </div>
            )}
          </section>
        )}

        {screen === 'account' && (
          <section className="document-view account-view">
            <div className="document-heading">
              <p className="dispatch-meta">{t.dispatch}</p>
              <h1>{t.accountTitle}</h1>
            </div>
            {profile ? (
              <div className="account-summary">
                <p>{t.signedInAs}</p>
                <h2>{profile.name}</h2>
                <p>{profile.email}</p>
                <div className="account-actions">
                  <button className="primary-action" type="button" onClick={() => navigate('admin')}>{t.ownerDemo} <Icon name="arrow" /></button>
                  <button className="text-action" type="button" onClick={() => { setProfile(null); navigate('shop') }}>{t.signOut}</button>
                </div>
              </div>
            ) : (
              <div className="account-layout">
                <div className="account-intro">
                  <p>{t.demoNote}</p>
                  <button className="text-action" type="button" onClick={() => navigate('admin')}>{t.ownerDemo} <Icon name="arrow" /></button>
                </div>
                <form className="paper-form" onSubmit={submitAccount}>
                  <div className="form-tabs">
                    <button type="button" className={!registerMode ? 'form-tab is-active' : 'form-tab'} onClick={() => { setRegisterMode(false); setNotice('') }}>{t.signIn}</button>
                    <button type="button" className={registerMode ? 'form-tab is-active' : 'form-tab'} onClick={() => { setRegisterMode(true); setNotice('') }}>{t.register}</button>
                  </div>
                  {registerMode && <label>{t.name}<input name="name" autoComplete="name" required /></label>}
                  <label>{t.email}<input name="email" type="email" autoComplete="email" required /></label>
                  <label>{t.password}<input name="password" type="password" autoComplete={registerMode ? 'new-password' : 'current-password'} required /></label>
                  <p className="demo-copy">{t.passwordNote}</p>
                  <button className="primary-action" type="submit">{t.submitAccount} <Icon name="arrow" /></button>
                </form>
              </div>
            )}
          </section>
        )}

        {screen === 'admin' && (
          <section className="document-view admin-view">
            <div className="document-heading admin-heading">
              <div>
                <p className="dispatch-meta">{t.dispatch} / DEMO MODE</p>
                <h1>{t.ownerTitle}</h1>
                <p>{t.ownerNote}</p>
              </div>
              <div className="admin-heading__actions">
                <button className="text-action" type="button" onClick={() => navigate('shop')}>{t.openShop} <Icon name="arrow" /></button>
                <button className="primary-action" type="button" onClick={() => startProductEdit()}><Icon name="plus" />{t.addProduct}</button>
              </div>
            </div>

            {editorOpen ? (
              <form className="product-editor" onSubmit={saveProduct}>
                <div className="editor-heading"><h2>{editingProductId ? t.editProduct : t.addProduct}</h2><button type="button" className="icon-button" onClick={() => { setEditingProductId(null); setEditorOpen(false); setProductDraft(emptyDraft); setProductError('') }} aria-label={t.cancel}><Icon name="close" /></button></div>
                <div className="editor-grid">
                  <label>{t.productNameVi}<input value={productDraft.nameVi} onChange={(event) => setProductDraft({ ...productDraft, nameVi: event.target.value })} required /></label>
                  <label>{t.productNameEn}<input value={productDraft.nameEn} onChange={(event) => setProductDraft({ ...productDraft, nameEn: event.target.value })} required /></label>
                  <label>{t.descriptionVi}<textarea value={productDraft.descriptionVi} onChange={(event) => setProductDraft({ ...productDraft, descriptionVi: event.target.value })} rows={3} /></label>
                  <label>{t.descriptionEn}<textarea value={productDraft.descriptionEn} onChange={(event) => setProductDraft({ ...productDraft, descriptionEn: event.target.value })} rows={3} /></label>
                  <label>{t.category}<select value={productDraft.category} onChange={(event) => { if (isCategory(event.target.value)) setProductDraft({ ...productDraft, category: event.target.value }) }}><option value="ceramics">{t.ceramics}</option><option value="paper">{t.paper}</option><option value="home">{t.home}</option></select></label>
                  <label>{t.price}<input type="number" min="0" step="1000" value={productDraft.price} onChange={(event) => setProductDraft({ ...productDraft, price: event.target.value })} required /></label>
                  <label>{t.stockCount}<input type="number" min="0" step="1" value={productDraft.stock} onChange={(event) => setProductDraft({ ...productDraft, stock: event.target.value })} required /></label>
                  <label>{t.imageUrl}<input type="text" value={productDraft.image} onChange={(event) => setProductDraft({ ...productDraft, image: event.target.value })} placeholder="https://…" /></label>
                </div>
                <label className="published-toggle"><input type="checkbox" checked={productDraft.published} onChange={(event) => setProductDraft({ ...productDraft, published: event.target.checked })} />{t.published}</label>
                {productError && <p className="form-error" role="alert">{productError}</p>}
                <button className="primary-action" type="submit">{t.saveProduct} <Icon name="arrow" /></button>
              </form>
            ) : null}

            {products.length ? (
              <div className="inventory-table-wrap">
                <table className="inventory-table" role="table">
                  <thead role="rowgroup"><tr role="row"><th scope="col" role="columnheader">{t.productNameVi}</th><th scope="col" role="columnheader">{t.itemLabel}</th><th scope="col" role="columnheader">{t.price}</th><th scope="col" role="columnheader">{t.stockCount}</th><th scope="col" role="columnheader">{t.status}</th><th scope="col" role="columnheader">{t.actions}</th></tr></thead>
                  <tbody role="rowgroup">
                    {products.map((product) => (
                      <tr key={product.id} role="row">
                        <td data-label={t.productNameVi} role="cell"><div className="inventory-product"><img src={product.image} alt="" /><span><b>{product.name.vi}</b><small>{product.name.en}</small></span></div></td>
                        <td data-label={t.itemLabel} role="cell"><span className="sku-cell">{product.sku}</span></td>
                        <td data-label={t.price} role="cell">{formatPrice(product.price)}</td>
                        <td data-label={t.stockCount} role="cell">{product.stock}</td>
                        <td data-label={t.status} role="cell"><span className={product.published ? 'status-label is-published' : 'status-label'}>{product.published ? t.visible : t.hidden}</span></td>
                        <td data-label={t.actions} role="cell"><div className="table-actions"><button type="button" className="icon-button" onClick={() => startProductEdit(product)} aria-label={`${t.editProduct}: ${product.name[language]}`}><Icon name="edit" /></button><button type="button" className="icon-button" onClick={() => handleDelete(product)} aria-label={`${t.delete}: ${product.name[language]}`}><Icon name="trash" /></button></div></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : <p className="empty-state">{t.emptyProducts}</p>}
          </section>
        )}

        {screen === 'checkout' && (
          <section className="document-view checkout-view">
            <div className="document-heading">
              <p className="dispatch-meta">{t.bag} / DEMO</p>
              <h1>{t.checkoutTitle}</h1>
              <p>{t.checkoutNote}</p>
            </div>
            {cartProducts.length ? (
              <div className="checkout-layout">
                <form className="paper-form" onSubmit={submitCheckout}>
                  <label>{t.fullName}<input name="name" autoComplete="name" required /></label>
                  <label>{t.email}<input name="email" type="email" autoComplete="email" required /></label>
                  <label>{t.address}<textarea name="address" autoComplete="street-address" rows={3} required /></label>
                  {notice && <p className="form-error" role="alert">{notice}</p>}
                  <button className="primary-action" type="submit">{t.placeOrder} <Icon name="arrow" /></button>
                </form>
                <aside className="order-slip">
                  <p className="dispatch-meta">{t.cartTitle}</p>
                  {cartProducts.map(({ product, quantity }) => <p className="checkout-line" key={product.id}><span>{product.name[language]} × {quantity}</span><b>{formatPrice(product.price * quantity)}</b></p>)}
                  <div className="order-slip__row"><span>{t.subtotal}</span><b>{formatPrice(subtotal)}</b></div>
                  <p className="demo-copy">{t.checkoutNote}</p>
                </aside>
              </div>
            ) : <div className="empty-sheet"><h2>{t.emptyCart}</h2><button type="button" className="text-action" onClick={() => navigate('shop')}>{t.browseShop} <Icon name="arrow" /></button></div>}
          </section>
        )}

        {screen === 'confirmation' && (
          <section className="confirmation-sheet">
            <span className="confirmation-seal">N / S</span>
            <p className="dispatch-meta">{t.orderReference}: {lastOrder}</p>
            <h1>{t.confirmationTitle}</h1>
            <p>{t.confirmationText}</p>
            <button className="primary-action" type="button" onClick={() => navigate('shop')}>{t.returnHome} <Icon name="arrow" /></button>
          </section>
        )}
      </main>

      <footer className="site-footer">
        <button className="footer-brand" type="button" onClick={() => navigate('shop')}>{t.brand}</button>
        <span>{t.footerNote}</span>
        <button type="button" onClick={() => navigate('admin')}>{t.owner} <Icon name="arrow" /></button>
      </footer>
    </div>
  )
}

export default App

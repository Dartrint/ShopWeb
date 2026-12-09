import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react'
import './App.css'

type Language = 'vi' | 'en'
type Category = 'strings' | 'keys' | 'audio' | 'percussion'
type Screen = 'shop' | 'detail' | 'cart' | 'account' | 'admin' | 'checkout' | 'confirmation' | 'showroom' | 'lessons' | 'receipt'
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
  featured: boolean
}
type CartLine = { productId: string; quantity: number }
type User = { id: string; name: string; email: string; role: 'shopper' | 'owner' }
type AuthConfig = { mode: 'node' } | { mode: 'client-proof'; ownerEmail: string }
type AuthChallenge = { salt: string; proofRequired: boolean }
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
type OrderLine = { productId: string; name: string; quantity: number; total: number }
type Receipt = { reference: string; status: string; total: number; lines: OrderLine[] }
type AdminOrder = {
  id: string
  reference: string
  customerName: string
  email: string
  address: string
  total: number
  status: string
  createdAt: string
}
type LessonRegistration = { id: string; name: string; email: string; course: 'beginner' | 'electric'; createdAt: string }

const categories: Category[] = ['strings', 'keys', 'audio', 'percussion']
const categoryNames: Record<Category, LocalizedText> = {
  strings: { vi: 'Dây', en: 'Strings' },
  keys: { vi: 'Phím', en: 'Keys' },
  audio: { vi: 'Âm thanh', en: 'Audio' },
  percussion: { vi: 'Bộ gõ', en: 'Percussion' },
}

const messages = {
  vi: {
    brand: 'DARTRINT',
    brandNote: 'Nhạc cụ · Thiết bị âm thanh',
    sampleNotice: 'Sản phẩm & giá minh họa · Chưa thu tiền',
    shop: 'Cửa hàng',
    showroom: 'Showroom',
    lessons: 'Lớp học',
    account: 'Tài khoản',
    owner: 'Quản lý shop',
    bag: 'Giỏ hàng',
    items: 'món',
    headline: 'Chạm vào âm thanh.',
    intro: 'Nhạc cụ cho những buổi tập đầu tiên, những ý tưởng mới và mọi khoảnh khắc ở giữa.',
    catalogLabel: 'Danh mục mẫu · Tần số 01',
    featureLabel: 'Tâm điểm',
    itemLabel: 'Mã mẫu',
    available: 'Còn hàng mẫu',
    outOfStock: 'Tạm hết hàng',
    viewProduct: 'Xem nhạc cụ',
    addToBag: 'Thêm vào giỏ',
    added: 'Đã thêm vào giỏ.',
    stock: 'Còn',
    stockLimit: 'Số lượng trong giỏ đã đạt tồn kho mẫu.',
    catalog: 'Chọn nhạc cụ',
    catalogIntro: 'Tìm theo tên hoặc lọc theo nhóm.',
    all: 'Tất cả',
    strings: 'Dây',
    keys: 'Phím',
    audio: 'Âm thanh',
    percussion: 'Bộ gõ',
    search: 'Tìm nhạc cụ',
    results: 'kết quả',
    noResults: 'Chưa tìm thấy nhạc cụ phù hợp. Hãy thử từ khóa khác.',
    loading: 'Đang tải danh mục…',
    apiUnavailable: 'Không thể kết nối cửa hàng. Hãy khởi động API rồi tải lại trang.',
    details: 'Chi tiết nhạc cụ',
    back: 'Quay lại cửa hàng',
    cartTitle: 'Giỏ hàng',
    emptyCart: 'Giỏ hàng đang trống.',
    browse: 'Khám phá nhạc cụ',
    quantity: 'Số lượng',
    remove: 'Bỏ khỏi giỏ',
    subtotal: 'Tạm tính',
    continueCheckout: 'Tiếp tục đặt hàng',
    checkoutTitle: 'Thông tin đặt hàng',
    checkoutNote: 'Cổng thanh toán chưa được kết nối. Đơn chỉ được lưu ở trạng thái chờ thiết lập thanh toán; không có khoản tiền nào được thu.',
    fullName: 'Họ và tên',
    email: 'Email',
    address: 'Địa chỉ nhận hàng',
    placeOrder: 'Tạo đơn chờ thanh toán',
    confirmationTitle: 'Đã ghi nhận yêu cầu đặt hàng',
    confirmationText: 'Đơn được lưu để shop xử lý sau khi thiết lập cổng thanh toán. Chưa có giao dịch, xác nhận mua bán hoặc giao hàng.',
    orderReference: 'Mã đơn',
    returnHome: 'Về cửa hàng',
    openReceipt: 'Xem thông tin đơn',
    accountTitle: 'Tài khoản Dartrint',
    signIn: 'Đăng nhập',
    register: 'Tạo tài khoản',
    name: 'Tên hiển thị',
    password: 'Mật khẩu',
    passwordNote: 'Mật khẩu cần ít nhất 12 ký tự. Tài khoản được lưu an toàn trên máy chủ.',
    submitAccount: 'Tiếp tục',
    signedInAs: 'Đang đăng nhập',
    shopperRole: 'Khách hàng',
    ownerRole: 'Chủ cửa hàng',
    currentPassword: 'Mật khẩu hiện tại',
    newPassword: 'Mật khẩu mới',
    confirmPassword: 'Xác nhận mật khẩu mới',
    changePassword: 'Đổi mật khẩu',
    passwordChangeNote: 'Nhập mật khẩu hiện tại để xác nhận thay đổi. Các phiên đăng nhập khác sẽ bị đăng xuất.',
    passwordRequirements: 'Dùng từ 12 đến 200 ký tự.',
    currentPasswordIncorrect: 'Mật khẩu hiện tại không chính xác.',
    passwordMismatch: 'Hai mật khẩu mới không khớp.',
    passwordSame: 'Mật khẩu mới cần khác mật khẩu hiện tại.',
    passwordChanged: 'Đã cập nhật mật khẩu. Phiên hiện tại vẫn được giữ.',
    signOut: 'Đăng xuất',
    ownerTitle: 'Quản lý danh mục',
    ownerNote: 'Đăng nhập bằng tài khoản chủ shop đã được cấu hình. Tại đây, bạn có thể quản lý nhạc cụ, đơn hàng và yêu cầu học.',
    addProduct: 'Thêm nhạc cụ',
    editProduct: 'Chỉnh sửa',
    saveProduct: 'Lưu nhạc cụ',
    cancel: 'Hủy',
    productNameVi: 'Tên · Tiếng Việt',
    productNameEn: 'Tên · English',
    descriptionVi: 'Mô tả · Tiếng Việt',
    descriptionEn: 'Mô tả · English',
    price: 'Giá mẫu (VND)',
    stockCount: 'Tồn kho',
    category: 'Nhóm nhạc cụ',
    imageUrl: 'Ảnh HTTPS hoặc /products/…',
    published: 'Hiển thị trong cửa hàng',
    status: 'Trạng thái',
    visible: 'Đang hiển thị',
    hidden: 'Đang ẩn',
    actions: 'Thao tác',
    delete: 'Xóa',
    emptyProducts: 'Chưa có nhạc cụ. Thêm sản phẩm đầu tiên để bắt đầu.',
    invalidProduct: 'Kiểm tra tên, mô tả, giá và số lượng tồn kho.',
    footerNote: 'Nhạc cụ mở lối cho điều bạn muốn chơi.',
    lessonsTitle: 'Bắt đầu từ một nốt nhạc.',
    lessonsIntro: 'Các lớp dưới đây là nội dung mẫu. Gửi thông tin quan tâm để lưu đăng ký minh họa.',
    lessonBeginner: 'Guitar căn bản',
    lessonBeginnerCopy: 'Tư thế, hợp âm mở và nhịp điệu đầu tiên.',
    lessonElectric: 'Guitar điện',
    lessonElectricCopy: 'Làm quen với dây đàn, hiệu ứng và cách tạo sắc thái.',
    lessonRegister: 'Gửi đăng ký quan tâm',
    lessonRegistered: 'Đã lưu đăng ký minh họa.',
    showroomTitle: 'Không gian của âm thanh.',
    showroomIntro: 'Một showroom trực tuyến để khám phá các nhạc cụ trong danh mục mẫu.',
    showroomAddress: 'Địa chỉ showroom sẽ được cập nhật khi shop cung cấp thông tin.',
    showroomNote: 'Hình ảnh, giá và tình trạng hàng hiện đều là nội dung minh họa. Cần thay bằng thông tin thật trước khi nhận khách.',
    openCatalog: 'Xem toàn bộ nhạc cụ',
    noOrders: 'Chưa có đơn hàng.',
    recentOrders: 'Đơn hàng mới',
    paymentPending: 'Chờ thiết lập thanh toán',
    lessonInterest: 'Quan tâm lớp học',
    receiptTitle: 'Thông tin đơn hàng',
    receiptNote: 'Đây không phải hóa đơn thuế hay xác nhận đã thanh toán.',
    printReceipt: 'In trang',
    tryAgain: 'Thử lại',
    formRequired: 'Vui lòng điền đầy đủ các trường bắt buộc.',
    emailRequired: 'Vui lòng nhập email hợp lệ.',
    serverError: 'Có lỗi kết nối. Vui lòng thử lại.',
    showroomVisit: 'Khám phá showroom',
    noAccount: 'Chưa có tài khoản?',
    sessionExpired: 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.',
  },
  en: {
    brand: 'DARTRINT',
    brandNote: 'Instruments · Audio',
    sampleNotice: 'Illustrative products & prices · No charge',
    shop: 'Shop',
    showroom: 'Showroom',
    lessons: 'Lessons',
    account: 'Account',
    owner: 'Manage shop',
    bag: 'Bag',
    items: 'items',
    headline: 'Find your frequency.',
    intro: 'Instruments for first practice sessions, new ideas, and every moment in between.',
    catalogLabel: 'Sample catalog · Frequency 01',
    featureLabel: 'In focus',
    itemLabel: 'Sample no.',
    available: 'Sample stock',
    outOfStock: 'Out of stock',
    viewProduct: 'View instrument',
    addToBag: 'Add to bag',
    added: 'Added to your bag.',
    stock: 'In stock',
    stockLimit: 'Your bag has reached the sample stock limit.',
    catalog: 'Choose your instrument',
    catalogIntro: 'Search by name or filter by family.',
    all: 'All',
    strings: 'Strings',
    keys: 'Keys',
    audio: 'Audio',
    percussion: 'Percussion',
    search: 'Find an instrument',
    results: 'results',
    noResults: 'No matching instruments. Try another search.',
    loading: 'Loading catalog…',
    apiUnavailable: 'The shop API is not reachable. Start it, then reload this page.',
    details: 'Instrument details',
    back: 'Back to shop',
    cartTitle: 'Your bag',
    emptyCart: 'Your bag is empty.',
    browse: 'Explore instruments',
    quantity: 'Quantity',
    remove: 'Remove from bag',
    subtotal: 'Subtotal',
    continueCheckout: 'Continue to order',
    checkoutTitle: 'Order details',
    checkoutNote: 'Payment is not configured. Orders are saved as awaiting payment setup; no money will be collected.',
    fullName: 'Full name',
    email: 'Email',
    address: 'Delivery address',
    placeOrder: 'Create pending order',
    confirmationTitle: 'Order request received',
    confirmationText: 'Your order is saved for shop follow-up after payment setup. No transaction, sale confirmation, or delivery has taken place.',
    orderReference: 'Order ref.',
    returnHome: 'Return to shop',
    openReceipt: 'View order details',
    accountTitle: 'Dartrint account',
    signIn: 'Sign in',
    register: 'Create account',
    name: 'Display name',
    password: 'Password',
    passwordNote: 'Use at least 12 characters. Accounts are stored securely on the server.',
    submitAccount: 'Continue',
    signedInAs: 'Signed in as',
    shopperRole: 'Shopper',
    ownerRole: 'Shop owner',
    currentPassword: 'Current password',
    newPassword: 'New password',
    confirmPassword: 'Confirm new password',
    changePassword: 'Change password',
    passwordChangeNote: 'Confirm the change with your current password. Other signed-in sessions will be signed out.',
    passwordRequirements: 'Use 12 to 200 characters.',
    currentPasswordIncorrect: 'The current password is incorrect.',
    passwordMismatch: 'The new passwords do not match.',
    passwordSame: 'Choose a new password different from your current one.',
    passwordChanged: 'Password updated. This session remains signed in.',
    signOut: 'Sign out',
    ownerTitle: 'Catalog management',
    ownerNote: 'Sign in with the configured shop-owner account to manage instruments, orders, and lesson requests.',
    addProduct: 'Add instrument',
    editProduct: 'Edit',
    saveProduct: 'Save instrument',
    cancel: 'Cancel',
    productNameVi: 'Name · Vietnamese',
    productNameEn: 'Name · English',
    descriptionVi: 'Description · Vietnamese',
    descriptionEn: 'Description · English',
    price: 'Sample price (VND)',
    stockCount: 'Stock',
    category: 'Instrument family',
    imageUrl: 'HTTPS image or /products/…',
    published: 'Visible in the shop',
    status: 'Status',
    visible: 'Published',
    hidden: 'Hidden',
    actions: 'Actions',
    delete: 'Delete',
    emptyProducts: 'No instruments yet. Add the first one to begin.',
    invalidProduct: 'Check the name, description, price, and stock quantity.',
    footerNote: 'For the sound you are ready to make.',
    lessonsTitle: 'Begin with one note.',
    lessonsIntro: 'These classes are sample content. Send your interest to save an illustrative registration.',
    lessonBeginner: 'Guitar foundations',
    lessonBeginnerCopy: 'Posture, open chords, and your first rhythms.',
    lessonElectric: 'Electric guitar',
    lessonElectricCopy: 'Explore strings, effects, and expressive tone.',
    lessonRegister: 'Register interest',
    lessonRegistered: 'Sample registration saved.',
    showroomTitle: 'A room for sound.',
    showroomIntro: 'An online showroom to explore instruments in the sample catalog.',
    showroomAddress: 'The physical showroom address will be added when supplied by the shop.',
    showroomNote: 'All imagery, prices, and stock are illustrative. Replace them with verified details before inviting visitors.',
    openCatalog: 'Browse all instruments',
    noOrders: 'No orders yet.',
    recentOrders: 'Recent orders',
    paymentPending: 'Payment setup required',
    lessonInterest: 'Lesson interest',
    receiptTitle: 'Order details',
    receiptNote: 'This is not a tax invoice or payment confirmation.',
    printReceipt: 'Print page',
    tryAgain: 'Try again',
    formRequired: 'Complete all required fields.',
    emailRequired: 'Enter a valid email address.',
    serverError: 'A connection error occurred. Please try again.',
    showroomVisit: 'Explore the showroom',
    noAccount: 'New to Dartrint?',
    sessionExpired: 'Your session expired. Please sign in again.',
  },
} as const

const emptyDraft: ProductDraft = {
  nameVi: '',
  nameEn: '',
  descriptionVi: '',
  descriptionEn: '',
  category: 'strings',
  price: '',
  stock: '',
  image: '',
  published: true,
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function readStorage<T>(key: string, fallback: T, isValid: (value: unknown) => value is T): T {
  try {
    const stored = window.localStorage.getItem(key)
    if (!stored) return fallback
    const value: unknown = JSON.parse(stored)
    if (isValid(value)) return value
    throw new Error(`Unexpected saved value for ${key}`)
  } catch (error) {
    console.error(`Could not read ${key} from local storage`, error)
    return fallback
  }
}

function isCart(value: unknown): value is CartLine[] {
  return Array.isArray(value) && value.every((line) =>
    isRecord(line) &&
    typeof line.productId === 'string' &&
    Number.isInteger(line.quantity) &&
    Number(line.quantity) > 0
  )
}

async function apiRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const headers = new Headers(init?.headers)
  if (init?.body && !headers.has('content-type')) headers.set('content-type', 'application/json')
  const response = await fetch(path, { ...init, headers, credentials: 'same-origin' })
  const payload: unknown = response.status === 204 ? null : await response.json()
  if (!response.ok) {
    const message = isRecord(payload) && typeof payload.error === 'string' ? payload.error : 'The request could not be completed.'
    throw new Error(message)
  }
  return payload as T
}

function bytesToHex(bytes: Uint8Array) {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')
}

function hexToBytes(value: string) {
  if (!/^[\da-f]{32}$/i.test(value)) throw new Error('The sign-in challenge is invalid. Please try again.')
  return Uint8Array.from({ length: value.length / 2 }, (_, index) =>
    Number.parseInt(value.slice(index * 2, index * 2 + 2), 16)
  )
}

async function derivePasswordProof(password: string, salt: string) {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits'],
  )
  const proof = await crypto.subtle.deriveBits({
    name: 'PBKDF2',
    hash: 'SHA-256',
    salt: hexToBytes(salt),
    iterations: 600_000,
  }, key, 256)
  return bytesToHex(new Uint8Array(proof))
}

function createPasswordSalt() {
  return bytesToHex(crypto.getRandomValues(new Uint8Array(16)))
}

function Icon({ name }: { name: 'search' | 'bag' | 'user' | 'arrow' | 'plus' | 'minus' | 'close' | 'edit' | 'trash' | 'pin' | 'music' }) {
  const drawings: Record<typeof name, ReactNode> = {
    search: <><circle cx="10.8" cy="10.8" r="6.3" /><path d="m15.5 15.5 4 4" /></>,
    bag: <><path d="M5 8h14l1 12H4L5 8Z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></>,
    user: <><circle cx="12" cy="8" r="3.2" /><path d="M5.2 20a6.8 6.8 0 0 1 13.6 0" /></>,
    arrow: <><path d="M4 12h15" /><path d="m13 5 7 7-7 7" /></>,
    plus: <><path d="M12 5v14M5 12h14" /></>,
    minus: <path d="M5 12h14" />,
    close: <><path d="m6 6 12 12M18 6 6 18" /></>,
    edit: <><path d="m4 16.5-.8 4.3 4.3-.8L19 8.5 15.5 5 4 16.5Z" /><path d="m13.5 7 3.5 3.5" /></>,
    trash: <><path d="M4 7h16M9 7V4h6v3m3 0-1 13H7L6 7m3 4v5m6-5v5" /></>,
    pin: <><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
    music: <><path d="M9 18V5l12-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="18" cy="16" r="3" /></>,
  }
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">{drawings[name]}</svg>
}

function App() {
  const [language, setLanguage] = useState<Language>(() => window.localStorage.getItem('dartrint-language') === 'en' ? 'en' : 'vi')
  const [products, setProducts] = useState<Product[]>([])
  const [cart, setCart] = useState<CartLine[]>(() => readStorage('dartrint-cart', [], isCart))
  const [profile, setProfile] = useState<User | null>(null)
  const [screen, setScreen] = useState<Screen>('shop')
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null)
  const [category, setCategory] = useState<Category | 'all'>('all')
  const [search, setSearch] = useState('')
  const [notice, setNotice] = useState('')
  const [apiError, setApiError] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [registerMode, setRegisterMode] = useState(false)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [editorOpen, setEditorOpen] = useState(false)
  const [draft, setDraft] = useState<ProductDraft>(emptyDraft)
  const [formError, setFormError] = useState('')
  const [receipt, setReceipt] = useState<Receipt | null>(null)
  const [orders, setOrders] = useState<AdminOrder[]>([])
  const [lessonRegistrations, setLessonRegistrations] = useState<LessonRegistration[]>([])

  const t = messages[language]
  const selectedProduct = products.find((product) => product.id === selectedProductId)
  const featuredProduct = products.find((product) => product.featured && product.published) ?? products.find((product) => product.published)
  const visibleProducts = useMemo(() => {
    const normalize = (value: string) => value.toLocaleLowerCase(language === 'vi' ? 'vi-VN' : 'en').normalize('NFD').replace(/\p{Diacritic}/gu, '')
    const query = normalize(search.trim())
    return products.filter((product) => {
      if (!product.published) return false
      if (category !== 'all' && product.category !== category) return false
      return normalize(`${product.name.vi} ${product.name.en} ${product.description.vi} ${product.description.en}`).includes(query)
    })
  }, [category, language, products, search])
  const cartProducts = cart.flatMap((line) => {
    const product = products.find((item) => item.id === line.productId && item.published)
    return product ? [{ product, quantity: line.quantity }] : []
  })
  const cartCount = cartProducts.reduce((total, line) => total + line.quantity, 0)
  const subtotal = cartProducts.reduce((total, line) => total + line.product.price * line.quantity, 0)

  useEffect(() => {
    document.documentElement.lang = language
    try {
      window.localStorage.setItem('dartrint-language', language)
      window.localStorage.setItem('dartrint-cart', JSON.stringify(cart))
    } catch (error) {
      console.error('Could not save shop preferences', error)
    }
  }, [cart, language])

  useEffect(() => {
    let active = true
    apiRequest<Product[]>('/api/products')
      .then((catalog) => {
        if (active) {
          setProducts(catalog)
          setApiError('')
        }
      })
      .catch((error: unknown) => {
        if (active) setApiError(error instanceof Error ? error.message : 'The catalog could not be loaded.')
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })
    apiRequest<{ user: User | null }>('/api/me')
      .then(({ user }) => { if (active) setProfile(user) })
      .catch((error: unknown) => {
        if (active) setApiError(error instanceof Error ? error.message : 'The account session could not be checked.')
      })
    return () => { active = false }
  }, [])

  useEffect(() => {
    if (profile?.role !== 'owner') return
    let active = true
    Promise.all([
      apiRequest<Product[]>('/api/products?all=true'),
      apiRequest<AdminOrder[]>('/api/admin/orders'),
      apiRequest<LessonRegistration[]>('/api/admin/lesson-registrations'),
    ]).then(([catalog, recentOrders, registrations]) => {
      if (active) {
        setProducts(catalog)
        setOrders(recentOrders)
        setLessonRegistrations(registrations)
      }
    }).catch((error: unknown) => {
      if (active) setApiError(error instanceof Error ? error.message : 'Owner information could not be loaded.')
    })
    return () => { active = false }
  }, [profile?.role])

  function navigate(next: Screen) {
    setNotice('')
    setApiError('')
    setScreen(next)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function formatPrice(price: number) {
    return new Intl.NumberFormat(language === 'vi' ? 'vi-VN' : 'en-US', {
      style: 'currency',
      currency: 'VND',
      maximumFractionDigits: 0,
    }).format(price)
  }

  function openProduct(product: Product) {
    setSelectedProductId(product.id)
    navigate('detail')
  }

  function chooseCategory(next: Category | 'all') {
    setCategory(next)
    setScreen('shop')
    setNotice('')
    window.requestAnimationFrame(() => document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' }))
  }

  function addToCart(product: Product) {
    if (product.stock < 1) return
    const currentQuantity = cart.find((line) => line.productId === product.id)?.quantity ?? 0
    if (currentQuantity >= product.stock) {
      setNotice(t.stockLimit)
      return
    }
    setCart((current) => current.some((line) => line.productId === product.id)
      ? current.map((line) => line.productId === product.id ? { ...line, quantity: line.quantity + 1 } : line)
      : [...current, { productId: product.id, quantity: 1 }])
    setNotice(`${product.name[language]} — ${t.added}`)
  }

  function updateQuantity(productId: string, quantity: number) {
    const product = products.find((item) => item.id === productId)
    if (!product) return
    setCart((current) => quantity < 1
      ? current.filter((line) => line.productId !== productId)
      : current.map((line) => line.productId === productId ? { ...line, quantity: Math.min(quantity, product.stock) } : line))
  }

  function startProductEdit(product?: Product) {
    setEditingProduct(product ?? null)
    setDraft(product ? {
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
    setEditorOpen(true)
    setFormError('')
  }

  async function saveProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const price = Number(draft.price)
    const stock = Number(draft.stock)
    if (!draft.nameVi.trim() || !draft.nameEn.trim() || !draft.descriptionVi.trim() || !draft.descriptionEn.trim() || !Number.isSafeInteger(price) || price < 0 || !Number.isSafeInteger(stock) || stock < 0) {
      setFormError(t.invalidProduct)
      return
    }
    setIsSubmitting(true)
    setFormError('')
    try {
      const payload = {
        name: { vi: draft.nameVi.trim(), en: draft.nameEn.trim() },
        description: { vi: draft.descriptionVi.trim(), en: draft.descriptionEn.trim() },
        category: draft.category,
        price,
        stock,
        image: draft.image.trim() || '/products/electric-guitar.jpg',
        published: draft.published,
      }
      const saved = await apiRequest<Product>(editingProduct ? `/api/admin/products/${editingProduct.id}` : '/api/admin/products', {
        method: editingProduct ? 'PUT' : 'POST',
        body: JSON.stringify(payload),
      })
      setProducts((current) => editingProduct
        ? current.map((product) => product.id === saved.id ? saved : product)
        : [...current, saved])
      setEditorOpen(false)
      setEditingProduct(null)
      setDraft(emptyDraft)
      setNotice(editingProduct ? t.editProduct : t.addProduct)
    } catch (error) {
      setFormError(error instanceof Error ? error.message : t.serverError)
    } finally {
      setIsSubmitting(false)
    }
  }

  async function deleteProduct(product: Product) {
    if (!window.confirm(language === 'vi' ? `Xóa ${product.name.vi}?` : `Delete ${product.name.en}?`)) return
    try {
      await apiRequest<void>(`/api/admin/products/${product.id}`, { method: 'DELETE' })
      setProducts((current) => current.filter((item) => item.id !== product.id))
      setCart((current) => current.filter((line) => line.productId !== product.id))
    } catch (error) {
      setApiError(error instanceof Error ? error.message : t.serverError)
    }
  }

  async function submitAccount(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const name = String(form.get('name') ?? '').trim()
    const email = String(form.get('email') ?? '').trim()
    const password = String(form.get('password') ?? '')
    if ((registerMode && !name) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setFormError(registerMode && !name ? t.formRequired : t.emailRequired)
      return
    }
    setIsSubmitting(true)
    setFormError('')
    try {
      const authConfig = await apiRequest<AuthConfig>('/api/auth/config')
      let payload: Record<string, string | number> = { name, email, password }
      if (authConfig.mode === 'client-proof') {
        if (registerMode) {
          const salt = createPasswordSalt()
          payload = {
            email,
            name,
            passwordLength: password.length,
            salt,
            proof: await derivePasswordProof(password, salt),
          }
        } else {
          const challenge = await apiRequest<AuthChallenge>('/api/auth/challenge', {
              method: 'POST',
              body: JSON.stringify({ email }),
            })
          payload = !challenge.proofRequired && email.toLowerCase() === authConfig.ownerEmail
            ? { email, password }
            : { email, proof: await derivePasswordProof(password, challenge.salt) }
        }
      }
      const result = await apiRequest<{ user: User }>(registerMode ? '/api/auth/register' : '/api/auth/login', {
        method: 'POST',
        body: JSON.stringify(payload),
      })
      setProfile(result.user)
      setNotice('')
      navigate('account')
    } catch (error) {
      setFormError(error instanceof Error ? error.message : t.serverError)
    } finally {
      setIsSubmitting(false)
    }
  }

  async function submitPasswordChange(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formElement = event.currentTarget
    const form = new FormData(formElement)
    const currentPassword = String(form.get('currentPassword') ?? '')
    const newPassword = String(form.get('newPassword') ?? '')
    const confirmPassword = String(form.get('confirmPassword') ?? '')
    const accountEmail = profile?.email
    if (!accountEmail) {
      setFormError(t.sessionExpired)
      return
    }
    if (newPassword.length < 12 || newPassword.length > 200) {
      setFormError(t.passwordRequirements)
      return
    }
    if (newPassword !== confirmPassword) {
      setFormError(t.passwordMismatch)
      return
    }
    if (newPassword === currentPassword) {
      setFormError(t.passwordSame)
      return
    }

    setIsSubmitting(true)
    setFormError('')
    try {
      const authConfig = await apiRequest<AuthConfig>('/api/auth/config')
      let payload: Record<string, string | number>
      if (authConfig.mode === 'client-proof') {
        const challenge = await apiRequest<AuthChallenge>('/api/auth/challenge', {
          method: 'POST',
          body: JSON.stringify({ email: accountEmail }),
        })
        const newSalt = createPasswordSalt()
        payload = {
          newSalt,
          newProof: await derivePasswordProof(newPassword, newSalt),
          newPasswordLength: newPassword.length,
        }
        if (challenge.proofRequired) {
          payload.currentProof = await derivePasswordProof(currentPassword, challenge.salt)
        } else {
          payload.currentPassword = currentPassword
        }
      } else {
        payload = { currentPassword, newPassword }
      }
      await apiRequest<void>('/api/account/password', {
        method: 'POST',
        body: JSON.stringify(payload),
      })
      formElement.reset()
      setNotice(t.passwordChanged)
    } catch (error) {
      const message = error instanceof Error ? error.message : ''
      setFormError(
        message === 'Current password is incorrect.' ? t.currentPasswordIncorrect :
        message === 'Use a password between 12 and 200 characters.' ? t.passwordRequirements :
        message === 'Sign in to continue.' || message === 'Your session has expired. Sign in again.' ? t.sessionExpired :
        message || t.serverError,
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  async function signOut() {
    try {
      await apiRequest<void>('/api/auth/logout', { method: 'POST' })
      setProfile(null)
      setProducts((current) => current.filter((product) => product.published))
      navigate('shop')
    } catch (error) {
      setApiError(error instanceof Error ? error.message : t.serverError)
    }
  }

  async function submitCheckout(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const name = String(form.get('name') ?? '').trim()
    const email = String(form.get('email') ?? '').trim()
    const address = String(form.get('address') ?? '').trim()
    if (!name || !address || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setFormError(!name || !address ? t.formRequired : t.emailRequired)
      return
    }
    setIsSubmitting(true)
    setFormError('')
    try {
      const order = await apiRequest<Receipt>('/api/orders', {
        method: 'POST',
        body: JSON.stringify({ name, email, address, lines: cartProducts.map(({ product, quantity }) => ({ productId: product.id, quantity })) }),
      })
      setReceipt(order)
      setCart([])
      setFormError('')
      navigate('confirmation')
    } catch (error) {
      setFormError(error instanceof Error ? error.message : t.serverError)
    } finally {
      setIsSubmitting(false)
    }
  }

  async function submitLessonRegistration(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formElement = event.currentTarget
    const form = new FormData(formElement)
    const name = String(form.get('name') ?? '').trim()
    const email = String(form.get('email') ?? '').trim()
    const course = String(form.get('course') ?? '')
    if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setFormError(!name ? t.formRequired : t.emailRequired)
      return
    }
    setIsSubmitting(true)
    setFormError('')
    try {
      await apiRequest<{ id: string }>('/api/lesson-registrations', {
        method: 'POST',
        body: JSON.stringify({ name, email, course }),
      })
      setNotice(t.lessonRegistered)
      formElement.reset()
    } catch (error) {
      setFormError(error instanceof Error ? error.message : t.serverError)
    } finally {
      setIsSubmitting(false)
    }
  }

  const tabs: { id: Category | 'all'; label: string }[] = [
    { id: 'all', label: t.all },
    ...categories.map((id) => ({ id, label: t[id] })),
  ]

  return (
    <div className="site-shell">
      <div className="sample-ribbon">
        <span>{t.sampleNotice}</span>
        <span className="sample-ribbon__issue">DRT / 01—26</span>
      </div>
      <header className="site-header">
        <div className="header-main">
          <button className="brand-lockup" type="button" onClick={() => navigate('shop')} aria-label={t.shop}>
            <span className="brand-lockup__symbol"><Icon name="music" /></span>
            <span className="brand-lockup__words"><b>{t.brand}</b><small>{t.brandNote}</small></span>
          </button>
          <nav className="main-nav" aria-label={t.catalog}>
            <button type="button" className={screen === 'shop' && category === 'all' ? 'nav-link is-current' : 'nav-link'} onClick={() => chooseCategory('all')}>{t.shop}</button>
            <button type="button" className={screen === 'shop' && category === 'strings' ? 'nav-link is-current' : 'nav-link'} onClick={() => chooseCategory('strings')}>{t.strings}</button>
            <button type="button" className={screen === 'shop' && category === 'keys' ? 'nav-link is-current' : 'nav-link'} onClick={() => chooseCategory('keys')}>{t.keys}</button>
            <button type="button" className={screen === 'showroom' ? 'nav-link is-current' : 'nav-link'} onClick={() => navigate('showroom')}>{t.showroom}</button>
            <button type="button" className={screen === 'lessons' ? 'nav-link is-current' : 'nav-link'} onClick={() => navigate('lessons')}>{t.lessons}</button>
          </nav>
          <div className="header-actions">
            <button className="language-switch" type="button" onClick={() => setLanguage(language === 'vi' ? 'en' : 'vi')} aria-label={`Language: ${language === 'vi' ? 'English' : 'Tiếng Việt'}`}>{language === 'vi' ? 'EN' : 'VI'}</button>
            <button className="icon-link account-link" type="button" onClick={() => navigate('account')} aria-label={profile?.name ?? t.account}><Icon name="user" /><span>{profile?.name ?? t.account}</span></button>
            <button className="icon-link bag-link" type="button" onClick={() => navigate('cart')} aria-label={`${t.bag}, ${cartCount} ${t.items}`}><Icon name="bag" /><span>{t.bag}<b>{String(cartCount).padStart(2, '0')}</b></span></button>
          </div>
        </div>
        <div className="header-sub">
          <span>{profile?.role === 'owner' ? t.signedInAs + ` ${profile.name}` : t.catalogLabel}</span>
          <button type="button" onClick={() => navigate('admin')}>{t.owner}<Icon name="arrow" /></button>
        </div>
      </header>

      {apiError && <p className="storage-warning" role="alert">{apiError === 'Failed to fetch' ? t.apiUnavailable : apiError}</p>}
      {notice && <p className="notice" role="status" aria-live="polite">{notice}<button type="button" onClick={() => setNotice('')} aria-label={t.tryAgain}><Icon name="close" /></button></p>}

      <main className="page-main">
        {screen === 'shop' && (
          <>
            <section className="dispatch-intro">
              <div className="dispatch-intro__line">
                <p className="dispatch-meta"><span className="edition-mark" />{t.catalogLabel}</p>
                <button className="dispatch-meta dispatch-count" type="button" onClick={() => navigate('showroom')}>{String(products.filter((product) => product.published).length).padStart(2, '0')} {t.results}<Icon name="arrow" /></button>
              </div>
              <div className="dispatch-intro__body">
                <h1>{t.headline}</h1>
                <div className="dispatch-intro__aside"><p>{t.intro}</p><p className="demo-copy">{t.sampleNotice}</p></div>
              </div>
            </section>

            {isLoading ? <p className="loading-state">{t.loading}</p> : featuredProduct ? (
              <section className="feature-sheet" aria-labelledby="feature-title">
                <div className="feature-margin" aria-label={`${t.itemLabel} ${featuredProduct.sku}`}>
                  <span className="feature-margin__number">{featuredProduct.sku.slice(-3)}</span>
                  <span className="vertical-note">{t.featureLabel}</span>
                  <span className="feature-margin__mark">DR / 01</span>
                </div>
                <button className="feature-image" type="button" onClick={() => openProduct(featuredProduct)} aria-label={`${t.viewProduct}: ${featuredProduct.name[language]}`}>
                  <img src={featuredProduct.image} alt={featuredProduct.alt[language]} fetchPriority="high" />
                  <span className="image-index">{t.itemLabel} {featuredProduct.sku}</span>
                </button>
                <div className="feature-copy">
                  <p className="feature-copy__availability"><span className="availability-dot" />{featuredProduct.stock > 0 ? t.available : t.outOfStock}</p>
                  <h2 id="feature-title">{featuredProduct.name[language]}</h2>
                  <p className="feature-copy__description">{featuredProduct.description[language]}</p>
                  <div className="feature-copy__bottom">
                    <span className="feature-price">{formatPrice(featuredProduct.price)}</span>
                    <button className="text-action" type="button" onClick={() => openProduct(featuredProduct)}>{t.viewProduct}<Icon name="arrow" /></button>
                    <button className="primary-action" type="button" onClick={() => addToCart(featuredProduct)} disabled={featuredProduct.stock < 1}>{t.addToBag}<Icon name="arrow" /></button>
                  </div>
                  <div className="feature-reference"><span>{t.itemLabel}</span><b>{featuredProduct.sku}</b></div>
                </div>
              </section>
            ) : (
              <div className="empty-sheet"><h2>{apiError ? t.apiUnavailable : t.emptyProducts}</h2><button className="text-action" type="button" onClick={() => navigate('admin')}>{t.owner}<Icon name="arrow" /></button></div>
            )}

            <section className="catalog-section" id="catalog">
              <div className="section-rule"><h2>{t.catalog}</h2><p>{t.catalogIntro}</p></div>
              <div className="catalog-tools">
                <label className="search-field"><Icon name="search" /><span className="visually-hidden">{t.search}</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={t.search} type="search" />{search && <button type="button" onClick={() => setSearch('')} aria-label={t.tryAgain}><Icon name="close" /></button>}</label>
                <div className="category-tabs" aria-label={t.catalog}>
                  {tabs.map((tab) => <button key={tab.id} type="button" className={category === tab.id ? 'category-tab is-active' : 'category-tab'} aria-pressed={category === tab.id} onClick={() => setCategory(tab.id)}>{tab.label}</button>)}
                </div>
              </div>
              <p className="catalog-count">{visibleProducts.length} {t.results}</p>
              {visibleProducts.length ? (
                <div className="product-list">
                  {visibleProducts.map((product, index) => (
                    <article className={`product-entry product-entry--${index % 3}`} key={product.id}>
                      <button className="product-entry__image" type="button" onClick={() => openProduct(product)} aria-label={`${t.viewProduct}: ${product.name[language]}`}><img src={product.image} alt={product.alt[language]} loading="lazy" /><span className="image-index">{product.sku} / {categoryNames[product.category][language]}</span></button>
                      <div className="product-entry__info">
                        <p className="product-entry__sku">{t.itemLabel} {product.sku}</p>
                        <h3><button type="button" onClick={() => openProduct(product)}>{product.name[language]}</button></h3>
                        <p className="product-entry__description">{product.description[language]}</p>
                        <div className="product-entry__buy"><span>{formatPrice(product.price)}</span><button type="button" onClick={() => addToCart(product)} disabled={product.stock < 1} aria-label={`${t.addToBag}: ${product.name[language]}`}><Icon name="plus" />{t.addToBag}</button></div>
                      </div>
                    </article>
                  ))}
                </div>
              ) : <p className="empty-state">{isLoading ? t.loading : t.noResults}</p>}
            </section>

            <section className="showroom-teaser">
              <div><p className="dispatch-meta">{t.showroom}</p><h2>{t.showroomTitle}</h2><p>{t.showroomIntro}</p></div>
              <button className="primary-action" type="button" onClick={() => navigate('showroom')}>{t.showroomVisit}<Icon name="arrow" /></button>
            </section>
          </>
        )}

        {screen === 'detail' && selectedProduct && (
          <section className="detail-view">
            <button className="back-link" type="button" onClick={() => navigate('shop')}><Icon name="arrow" />{t.back}</button>
            <div className="detail-sheet">
              <figure className="detail-image"><img src={selectedProduct.image} alt={selectedProduct.alt[language]} /></figure>
              <div className="detail-copy">
                <p className="dispatch-meta">{selectedProduct.sku} / {categoryNames[selectedProduct.category][language]}</p>
                <h1>{selectedProduct.name[language]}</h1>
                <p className="detail-description">{selectedProduct.description[language]}</p>
                <p className="detail-stock">{selectedProduct.stock > 0 ? `${t.stock}: ${selectedProduct.stock}` : t.outOfStock}</p>
                <p className="detail-price">{formatPrice(selectedProduct.price)}</p>
                <button className="primary-action" type="button" onClick={() => addToCart(selectedProduct)} disabled={selectedProduct.stock < 1}>{t.addToBag}<Icon name="arrow" /></button>
                <p className="demo-copy">{t.sampleNotice}</p>
              </div>
            </div>
          </section>
        )}

        {screen === 'cart' && (
          <section className="document-view">
            <div className="document-heading"><p className="dispatch-meta">{t.bag}</p><h1>{t.cartTitle}</h1></div>
            {cartProducts.length ? (
              <div className="cart-layout">
                <div className="cart-lines">
                  {cartProducts.map(({ product, quantity }) => (
                    <article className="cart-line" key={product.id}>
                      <img src={product.image} alt={product.alt[language]} />
                      <div className="cart-line__info"><p className="product-entry__sku">{product.sku}</p><h2>{product.name[language]}</h2><p>{formatPrice(product.price)}</p><div className="quantity-control" aria-label={`${t.quantity}: ${product.name[language]}`}><button type="button" onClick={() => updateQuantity(product.id, quantity - 1)} aria-label={t.remove}><Icon name="minus" /></button><span>{quantity}</span><button type="button" onClick={() => updateQuantity(product.id, quantity + 1)} disabled={quantity >= product.stock} aria-label={t.quantity}><Icon name="plus" /></button></div></div>
                      <button className="remove-line" type="button" onClick={() => updateQuantity(product.id, 0)} aria-label={`${t.remove}: ${product.name[language]}`}><Icon name="trash" /></button>
                    </article>
                  ))}
                </div>
                <aside className="order-slip"><p className="dispatch-meta">{t.bag}</p><div className="order-slip__row"><span>{t.subtotal}</span><b>{formatPrice(subtotal)}</b></div><p className="demo-copy">{t.checkoutNote}</p><button className="primary-action" type="button" onClick={() => navigate('checkout')}>{t.continueCheckout}<Icon name="arrow" /></button></aside>
              </div>
            ) : <div className="empty-sheet"><h2>{t.emptyCart}</h2><button className="text-action" type="button" onClick={() => navigate('shop')}>{t.browse}<Icon name="arrow" /></button></div>}
          </section>
        )}

        {screen === 'account' && (
          <section className="document-view account-view">
            <div className="document-heading"><p className="dispatch-meta">{t.brand}</p><h1>{t.accountTitle}</h1></div>
            {profile ? (
              <div className="account-layout account-layout--signed-in">
                <section className="account-profile" aria-label={t.signedInAs}>
                  <h2>{profile.name}</h2>
                  <p>{profile.email}</p>
                  <p className="account-role">{profile.role === 'owner' ? t.ownerRole : t.shopperRole}</p>
                  <div className="account-actions">
                    {profile.role === 'owner' && <button className="primary-action" type="button" onClick={() => navigate('admin')}>{t.owner}<Icon name="arrow" /></button>}
                    <button className="text-action" type="button" onClick={() => void signOut()}>{t.signOut}</button>
                  </div>
                </section>
                <div className="account-settings">
                  <div className="account-settings__heading">
                    <h2>{t.changePassword}</h2>
                    <p>{t.passwordChangeNote}</p>
                  </div>
                  <form className="paper-form account-password-form" onSubmit={(event) => void submitPasswordChange(event)}>
                    <label>{t.currentPassword}<input name="currentPassword" type="password" autoComplete="current-password" required maxLength={200} /></label>
                    <label>{t.newPassword}<input name="newPassword" type="password" autoComplete="new-password" required minLength={12} maxLength={200} aria-describedby="password-requirements" /></label>
                    <label>{t.confirmPassword}<input name="confirmPassword" type="password" autoComplete="new-password" required minLength={12} maxLength={200} aria-describedby="password-requirements" /></label>
                    <p className="form-hint" id="password-requirements">{t.passwordRequirements}</p>
                    {formError && <p className="form-error" role="alert">{formError}</p>}
                    <button className="primary-action" type="submit" disabled={isSubmitting}>{isSubmitting ? t.loading : t.changePassword}<Icon name="arrow" /></button>
                  </form>
                </div>
              </div>
            ) : (
              <div className="account-layout">
                <div className="account-intro"><p>{t.passwordNote}</p><p>{t.noAccount}</p></div>
                <form className="paper-form" onSubmit={(event) => void submitAccount(event)}>
                  <div className="form-tabs"><button type="button" className={!registerMode ? 'form-tab is-active' : 'form-tab'} onClick={() => { setRegisterMode(false); setFormError('') }}>{t.signIn}</button><button type="button" className={registerMode ? 'form-tab is-active' : 'form-tab'} onClick={() => { setRegisterMode(true); setFormError('') }}>{t.register}</button></div>
                  {registerMode && <label>{t.name}<input name="name" autoComplete="name" required maxLength={100} /></label>}
                  <label>{t.email}<input name="email" type="email" autoComplete="email" required maxLength={254} /></label>
                  <label>{t.password}<input name="password" type="password" autoComplete={registerMode ? 'new-password' : 'current-password'} required minLength={registerMode ? 12 : 1} maxLength={200} /></label>
                  {formError && <p className="form-error" role="alert">{formError}</p>}
                  <button className="primary-action" type="submit" disabled={isSubmitting}>{isSubmitting ? t.loading : t.submitAccount}<Icon name="arrow" /></button>
                </form>
              </div>
            )}
          </section>
        )}

        {screen === 'admin' && (
          <section className="document-view admin-view">
            <div className="document-heading admin-heading"><div><p className="dispatch-meta">{t.brand} / OWNER</p><h1>{t.ownerTitle}</h1><p>{t.ownerNote}</p></div>{profile?.role === 'owner' && <button className="primary-action" type="button" onClick={() => startProductEdit()}><Icon name="plus" />{t.addProduct}</button>}</div>
            {profile?.role !== 'owner' ? <div className="empty-sheet"><h2>{t.owner}</h2><p>{t.accountTitle}</p><button className="text-action" type="button" onClick={() => navigate('account')}>{t.signIn}<Icon name="arrow" /></button></div> : (
              <>
                {editorOpen && <form className="product-editor" onSubmit={(event) => void saveProduct(event)}>
                  <div className="editor-heading"><h2>{editingProduct ? t.editProduct : t.addProduct}</h2><button type="button" className="icon-button" onClick={() => { setEditorOpen(false); setEditingProduct(null); setDraft(emptyDraft) }} aria-label={t.cancel}><Icon name="close" /></button></div>
                  <div className="editor-grid">
                    <label>{t.productNameVi}<input value={draft.nameVi} onChange={(event) => setDraft({ ...draft, nameVi: event.target.value })} maxLength={120} required /></label>
                    <label>{t.productNameEn}<input value={draft.nameEn} onChange={(event) => setDraft({ ...draft, nameEn: event.target.value })} maxLength={120} required /></label>
                    <label>{t.descriptionVi}<textarea value={draft.descriptionVi} onChange={(event) => setDraft({ ...draft, descriptionVi: event.target.value })} maxLength={1200} required rows={3} /></label>
                    <label>{t.descriptionEn}<textarea value={draft.descriptionEn} onChange={(event) => setDraft({ ...draft, descriptionEn: event.target.value })} maxLength={1200} required rows={3} /></label>
                    <label>{t.category}<select value={draft.category} onChange={(event) => { if (categories.includes(event.target.value as Category)) setDraft({ ...draft, category: event.target.value as Category }) }}>{categories.map((id) => <option key={id} value={id}>{categoryNames[id][language]}</option>)}</select></label>
                    <label>{t.price}<input type="number" min="0" step="1000" value={draft.price} onChange={(event) => setDraft({ ...draft, price: event.target.value })} required /></label>
                    <label>{t.stockCount}<input type="number" min="0" step="1" value={draft.stock} onChange={(event) => setDraft({ ...draft, stock: event.target.value })} required /></label>
                    <label>{t.imageUrl}<input value={draft.image} onChange={(event) => setDraft({ ...draft, image: event.target.value })} placeholder="/products/…" maxLength={500} required /></label>
                  </div>
                  <label className="published-toggle"><input type="checkbox" checked={draft.published} onChange={(event) => setDraft({ ...draft, published: event.target.checked })} />{t.published}</label>
                  {formError && <p className="form-error" role="alert">{formError}</p>}
                  <button className="primary-action" type="submit" disabled={isSubmitting}>{isSubmitting ? t.loading : t.saveProduct}<Icon name="arrow" /></button>
                </form>}
                <div className="inventory-table-wrap">
                  <table className="inventory-table"><thead><tr><th scope="col">{t.productNameVi}</th><th scope="col">{t.itemLabel}</th><th scope="col">{t.price}</th><th scope="col">{t.stockCount}</th><th scope="col">{t.status}</th><th scope="col">{t.actions}</th></tr></thead>
                    <tbody>{products.map((product) => <tr key={product.id}><td data-label={t.productNameVi}><div className="inventory-product"><img src={product.image} alt="" /><span><b>{product.name.vi}</b><small>{product.name.en}</small></span></div></td><td data-label={t.itemLabel}><span className="sku-cell">{product.sku}</span></td><td data-label={t.price}>{formatPrice(product.price)}</td><td data-label={t.stockCount}>{product.stock}</td><td data-label={t.status}><span className={product.published ? 'status-label is-published' : 'status-label'}>{product.published ? t.visible : t.hidden}</span></td><td data-label={t.actions}><div className="table-actions"><button type="button" className="icon-button" onClick={() => startProductEdit(product)} aria-label={`${t.editProduct}: ${product.name[language]}`}><Icon name="edit" /></button><button type="button" className="icon-button" onClick={() => void deleteProduct(product)} aria-label={`${t.delete}: ${product.name[language]}`}><Icon name="trash" /></button></div></td></tr>)}</tbody>
                  </table>
                </div>
                <section className="admin-orders"><h2>{t.recentOrders}</h2>{orders.length ? orders.map((order) => <article key={order.id}><div><b>{order.reference}</b><span>{order.customerName} · {order.email}</span><small>{order.address}</small></div><span>{formatPrice(order.total)}</span><small>{t.paymentPending}</small></article>) : <p className="empty-state">{t.noOrders}</p>}</section>
                <section className="admin-orders"><h2>{t.lessonInterest}</h2>{lessonRegistrations.length ? lessonRegistrations.map((registration) => <article key={registration.id}><div><b>{registration.name}</b><span>{registration.email}</span></div><span>{t[registration.course === 'beginner' ? 'lessonBeginner' : 'lessonElectric']}</span></article>) : <p className="empty-state">{t.noOrders}</p>}</section>
              </>
            )}
          </section>
        )}

        {screen === 'checkout' && (
          <section className="document-view checkout-view">
            <div className="document-heading"><p className="dispatch-meta">{t.bag} / PAYMENT NOT CONFIGURED</p><h1>{t.checkoutTitle}</h1><p>{t.checkoutNote}</p></div>
            {cartProducts.length ? <div className="checkout-layout">
              <form className="paper-form" onSubmit={(event) => void submitCheckout(event)}>
                <label>{t.fullName}<input name="name" autoComplete="name" required maxLength={120} /></label>
                <label>{t.email}<input name="email" type="email" autoComplete="email" required maxLength={254} /></label>
                <label>{t.address}<textarea name="address" autoComplete="street-address" rows={3} required maxLength={500} /></label>
                {formError && <p className="form-error" role="alert">{formError}</p>}
                <button className="primary-action" type="submit" disabled={isSubmitting}>{isSubmitting ? t.loading : t.placeOrder}<Icon name="arrow" /></button>
              </form>
              <aside className="order-slip"><p className="dispatch-meta">{t.cartTitle}</p>{cartProducts.map(({ product, quantity }) => <p className="checkout-line" key={product.id}><span>{product.name[language]} × {quantity}</span><b>{formatPrice(product.price * quantity)}</b></p>)}<div className="order-slip__row"><span>{t.subtotal}</span><b>{formatPrice(subtotal)}</b></div><p className="demo-copy">{t.sampleNotice}</p></aside>
            </div> : <div className="empty-sheet"><h2>{t.emptyCart}</h2><button className="text-action" type="button" onClick={() => navigate('shop')}>{t.browse}<Icon name="arrow" /></button></div>}
          </section>
        )}

        {screen === 'confirmation' && receipt && (
          <section className="confirmation-sheet">
            <span className="confirmation-seal"><Icon name="music" /></span>
            <p className="dispatch-meta">{t.orderReference}: {receipt.reference} / {t.paymentPending}</p>
            <h1>{t.confirmationTitle}</h1><p>{t.confirmationText}</p>
            <div className="confirmation-actions"><button className="primary-action" type="button" onClick={() => navigate('receipt')}>{t.openReceipt}<Icon name="arrow" /></button><button className="text-action" type="button" onClick={() => navigate('shop')}>{t.returnHome}</button></div>
          </section>
        )}

        {screen === 'receipt' && receipt && (
          <section className="document-view receipt-view">
            <div className="document-heading"><p className="dispatch-meta">{t.orderReference}: {receipt.reference}</p><h1>{t.receiptTitle}</h1><p>{t.receiptNote}</p></div>
            <div className="receipt-lines">{receipt.lines.map((line) => <p className="checkout-line" key={line.productId}><span>{line.name} × {line.quantity}</span><b>{formatPrice(line.total)}</b></p>)}<div className="order-slip__row"><span>{t.subtotal}</span><b>{formatPrice(receipt.total)}</b></div><p className="demo-copy">{t.paymentPending}</p><button className="primary-action no-print" type="button" onClick={() => window.print()}>{t.printReceipt}</button></div>
          </section>
        )}

        {screen === 'showroom' && (
          <section className="document-view showroom-view">
            <div className="showroom-heading"><div><p className="dispatch-meta">{t.brand} / {t.showroom}</p><h1>{t.showroomTitle}</h1><p>{t.showroomIntro}</p></div><div className="showroom-status">{t.sampleNotice}</div></div>
            <div className="showroom-gallery">{products.filter((product) => product.published).slice(0, 3).map((product, index) => <button className={`showroom-frame showroom-frame--${index}`} type="button" key={product.id} onClick={() => openProduct(product)}><img src={product.image} alt={product.alt[language]} /><span><b>{product.name[language]}</b><small>{product.sku} / {categoryNames[product.category][language]}</small></span></button>)}</div>
            <div className="showroom-bottom"><p><Icon name="pin" />{t.showroomAddress}</p><p>{t.showroomNote}</p><button className="primary-action" type="button" onClick={() => navigate('shop')}>{t.openCatalog}<Icon name="arrow" /></button></div>
          </section>
        )}

        {screen === 'lessons' && (
          <section className="document-view lessons-view">
            <div className="document-heading"><p className="dispatch-meta">{t.brand} / {t.lessons}</p><h1>{t.lessonsTitle}</h1><p>{t.lessonsIntro}</p></div>
            <div className="lesson-layout">
              <div className="lesson-list"><article><span>01</span><div><h2>{t.lessonBeginner}</h2><p>{t.lessonBeginnerCopy}</p></div></article><article><span>02</span><div><h2>{t.lessonElectric}</h2><p>{t.lessonElectricCopy}</p></div></article></div>
              <form className="paper-form lesson-form" onSubmit={(event) => void submitLessonRegistration(event)}>
                <label>{t.name}<input name="name" autoComplete="name" required maxLength={100} /></label>
                <label>{t.email}<input name="email" type="email" autoComplete="email" required maxLength={254} /></label>
                <label>{t.category}<select name="course"><option value="beginner">{t.lessonBeginner}</option><option value="electric">{t.lessonElectric}</option></select></label>
                {formError && <p className="form-error" role="alert">{formError}</p>}
                <button className="primary-action" type="submit" disabled={isSubmitting}>{isSubmitting ? t.loading : t.lessonRegister}<Icon name="arrow" /></button>
              </form>
            </div>
          </section>
        )}
      </main>

      <footer className="site-footer">
        <button className="footer-brand" type="button" onClick={() => navigate('shop')}><Icon name="music" />{t.brand}</button>
        <span>{t.footerNote}</span>
        <button type="button" onClick={() => navigate('showroom')}>{t.showroom}<Icon name="arrow" /></button>
      </footer>
    </div>
  )
}

export default App

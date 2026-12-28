export type MenuItem = {
  id: number;
  name: string;
  description: string;
  price: number;
  imageUrl?: string;
  available: boolean;
  vegetarian: boolean;
  spicy: boolean;
};

export type Coordinates = {
  latitude: number;
  longitude: number;
};

export type CartItem = {
  menuItemId: number;
  restaurantId: number;
  restaurantName: string;
  itemName: string;
  price: number;
  imageUrl?: string;
  quantity: number;
};

export type RestaurantPreviewItem = {
  id: number;
  name: string;
  price: number;
  imageUrl?: string;
};

export type Review = {
  id: number;
  customerName: string;
  customerProfileImageUrl?: string | null;
  rating: number;
  comment?: string | null;
  createdAt: string;
};

export type ReviewRequest = {
  orderId: number;
  rating: number;
  comment?: string;
};

export type RestaurantSummary = {
  id: number;
  name: string;
  brandName?: string | null;
  description: string;
  cuisine: string;
  city: string;
  address: string;
  verified: boolean;
  latitude: number;
  longitude: number;
  averageRating: number;
  reviewCount: number;
  distanceKm?: number | null;
  estimatedDeliveryFee?: number | null;
  featuredItems?: RestaurantPreviewItem[];
};

export type RestaurantDetail = RestaurantSummary & {
  latitude: number;
  longitude: number;
  menu: MenuItem[];
  reviews: Review[];
};

export type FulfillmentType = "DELIVERY" | "PICKUP";

export type OrderStatus = "RECEIVED" | "PREPARING" | "OUT_FOR_DELIVERY" | "DELIVERED" | "READY_FOR_PICKUP" | "PICKED_UP";

export type PaymentStatus = "PENDING" | "INITIALIZED" | "PAID" | "FAILED";

export type PaymentInitialization = {
  provider: string;
  reference: string;
  authorizationUrl: string;
};

export type OrderItem = {
  id: number;
  menuItemId: number;
  name: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
};

export type Order = {
  id: number;
  groupReference?: string | null;
  restaurantId: number;
  restaurantName: string;
  restaurantAverageRating: number;
  customerName: string;
  customerProfileImageUrl?: string | null;
  deliveryPersonName?: string | null;
  deliveryPersonEmail?: string | null;
  deliveryPersonProfileImageUrl?: string | null;
  deliveryPersonVehicleType?: string | null;
  deliveryPersonCompletedDeliveries?: number | null;
  fulfillmentType: FulfillmentType;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentReference: string;
  deliveryAddress: string;
  deliveryLatitude: number;
  deliveryLongitude: number;
  restaurantLatitude: number;
  restaurantLongitude: number;
  distanceKm: number;
  subtotal: number;
  deliveryFee: number;
  ownerAllocation: number;
  total: number;
  createdAt: string;
  completedAt?: string | null;
  items: OrderItem[];
  reviewed: boolean;
  payment?: PaymentInitialization | null;
};

export type OrderBatch = {
  groupReference: string;
  subtotal: number;
  deliveryFee: number;
  total: number;
  orders: Order[];
  payment?: PaymentInitialization | null;
};

export type AdminTrendPoint = {
  label: string;
  transactionCount: number;
  volume: number;
};

export type AdminTransaction = {
  id: number;
  orderId: number;
  reference: string;
  userEmail: string;
  userName: string;
  amount: number;
  status: string;
  createdAt: string;
  method: string;
  refundedAmount: number;
  chargebackAmount: number;
  highValue: boolean;
};

export type AdminAuditLog = {
  id: number;
  actorEmail: string;
  actorRole: string;
  action: string;
  targetType: string;
  targetId?: string | null;
  details?: string | null;
  ipAddress?: string | null;
  createdAt: string;
};

export type AdminSessionRecord = {
  id: number;
  userEmail: string;
  userName: string;
  userRole: string;
  ipAddress: string;
  userAgent?: string | null;
  active: boolean;
  createdAt: string;
  lastSeenAt: string;
  expiresAt: string;
};

export type AdminUserTransactionPreview = {
  transactionId: number;
  reference: string;
  amount: number;
  status: string;
  createdAt: string;
};

export type AdminUserInsight = {
  id: number;
  fullName: string;
  email: string;
  role: string;
  active: boolean;
  balance: number;
  kycStatus: string;
  riskFlagged: boolean;
  alertNote?: string | null;
  transactionCount: number;
  recentTransactions: AdminUserTransactionPreview[];
};

export type AdminDeliveryPersonnelEarnings = {
  deliveryPersonId: number;
  deliveryPersonName: string;
  deliveryPersonEmail: string;
  totalEarnings: number;
  pendingEarnings: number;
  paidEarnings: number;
  completedDeliveries: number;
};

export type AdminDeliveryCommission = {
  id: number;
  deliveryPersonId: number;
  deliveryPersonName: string;
  deliveryPersonEmail: string;
  orderId: number;
  groupReference?: string | null;
  deliveryFee: number;
  commissionAmount: number;
  paymentStatus: "PENDING" | "PAID";
  createdAt: string;
  paidAt?: string | null;
};

export type AdminDeliverySettings = {
  deliveryBaseFee: number;
  deliveryFeePerKm: number;
  freeDeliveryUnderKm: number;
  commissionType: "FIXED" | "DELIVERY_FEE_PERCENTAGE";
  fixedCommissionAmount: number;
  commissionPercentage: number;
};

export type AdminRestaurant = {
  id: number;
  name: string;
  brandName?: string | null;
  ownerName?: string | null;
  ownerEmail?: string | null;
  city: string;
  address: string;
  active: boolean;
  verified: boolean;
  createdAt: string;
};

export type AdminWithdrawal = {
  id: number;
  userId: number;
  userName: string;
  userEmail: string;
  userRole: "DELIVERY" | "RESTAURANT";
  amount: number;
  status: "PENDING" | "APPROVED" | "REJECTED" | "PAID";
  provider: string;
  reference: string;
  paystackReference?: string | null;
  destinationType: "ghipss" | "mobile_money";
  bankCode: string;
  accountNumber: string;
  accountName: string;
  reason?: string | null;
  failureReason?: string | null;
  createdAt: string;
  reviewedAt?: string | null;
  processedAt?: string | null;
};

export type AdminDashboard = {
  totalRestaurants: number;
  totalOrders: number;
  totalReviews: number;
  totalUsers: number;
  activeSessions: number;
  totalRevenue: number;
  transactionsToday: number;
  transactionsThisMonth: number;
  transactionsThisYear: number;
  refundsTotal: number;
  chargebacksTotal: number;
  netSettlementAmount: number;
  totalOwnerAllocations: number;
  completedDeliveries: number;
  totalCommissionOwed: number;
  pendingCommissionTotal: number;
  paidCommissionTotal: number;
  pendingWithdrawalTotal: number;
  approvedWithdrawalTotal: number;
  paidWithdrawalTotal: number;
  rejectedWithdrawalTotal: number;
  deliveryPersonnelEarnings: AdminDeliveryPersonnelEarnings[];
  volumeTrends: AdminTrendPoint[];
  topRestaurants: RestaurantSummary[];
};

export type UploadedImage = {
  url: string;
  publicId: string;
  originalFilename?: string | null;
};

export type OwnerDashboard = {
  ownerName: string;
  ownerEmail: string;
  allocatedRevenue: number;
  walletBalance: number;
  reservedBalance: number;
  availableBalance: number;
  withdrawnTotal: number;
  restaurants: RestaurantSummary[];
  orders: Order[];
};

export type WithdrawalBankOption = {
  code: string;
  name: string;
  type: "ghipss" | "mobile_money";
};

export type WithdrawalRecord = {
  id: number;
  amount: number;
  status: "PENDING" | "APPROVED" | "REJECTED" | "PAID";
  provider: string;
  reference: string;
  paystackReference?: string | null;
  destinationType: "ghipss" | "mobile_money";
  bankCode: string;
  accountNumber: string;
  accountName: string;
  reason?: string | null;
  failureReason?: string | null;
  createdAt: string;
  reviewedAt?: string | null;
  processedAt?: string | null;
};

export type WithdrawalDashboard = {
  fullName: string;
  email: string;
  walletBalance: number;
  reservedBalance: number;
  availableBalance: number;
  withdrawnTotal: number;
  withdrawals: WithdrawalRecord[];
};

export type DeliveryLocation = {
  latitude: number;
  longitude: number;
};

export type DeliveryDashboard = {
  driverName: string;
  driverEmail: string;
  currentLatitude?: number | null;
  currentLongitude?: number | null;
  walletBalance: number;
  reservedBalance: number;
  availableBalance: number;
  withdrawnTotal: number;
  earnings: DeliveryEarningsSummary;
  commissions: DeliveryCommission[];
  availableOrders: Order[];
  assignedOrders: Order[];
};

export type DeliveryEarningsSummary = {
  totalEarnings: number;
  pendingEarnings: number;
  paidEarnings: number;
  completedDeliveries: number;
};

export type DeliveryCommission = {
  id: number;
  orderId: number;
  deliveryFee: number;
  commissionAmount: number;
  paymentStatus: "PENDING" | "PAID";
  createdAt: string;
  paidAt?: string | null;
};

export type UserRole = "USER" | "DELIVERY" | "RESTAURANT" | "ADMIN";

export type AuthSession = {
  token: string;
  fullName: string;
  email: string;
  role: UserRole;
  profileImageUrl?: string | null;
  expiresAt?: string;
};

export type AdminTransactionFilters = {
  start?: string;
  end?: string;
  status?: string;
  minAmount?: string;
  maxAmount?: string;
  search?: string;
  sortBy?: string;
  sortDirection?: string;
};

export type LoginRequest = {
  email: string;
  password: string;
};

export type RegisterUserRequest = {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
  profileImageUrl?: string;
};

export type AccountProfile = {
  fullName: string;
  email: string;
  role: UserRole;
  profileImageUrl?: string | null;
};

export type ForgotPasswordRequest = {
  email: string;
};

export type ForgotPasswordResult = {
  message: string;
  previewResetUrl?: string | null;
  expiresAt?: string | null;
};

export type CreateWithdrawalRequest = {
  amount: number;
  destinationType: "ghipss" | "mobile_money";
  bankCode: string;
  accountNumber: string;
  accountName: string;
  reason?: string;
};

export type ResetPasswordRequest = {
  token: string;
  password: string;
  confirmPassword: string;
};

export type VerifyResetTokenRequest = {
  token: string;
};

export type VerifyResetTokenResult = {
  valid: boolean;
  message: string;
};

export type PlaceOrderPayload = {
  fulfillmentType: FulfillmentType;
  restaurantId: number;
  deliveryAddress: string;
  deliveryLatitude: number;
  deliveryLongitude: number;
  customerEmail: string;
  items: Array<{
    menuItemId: number;
    quantity: number;
  }>;
};

export type PlaceGroupOrderPayload = {
  fulfillmentType: FulfillmentType;
  deliveryAddress: string;
  deliveryLatitude: number;
  deliveryLongitude: number;
  customerEmail: string;
  items: Array<{
    menuItemId: number;
    quantity: number;
  }>;
};

export type RestaurantOwnerRegisterRequest = {
  fullName: string;
  email: string;
  password: string;
  restaurantName: string;
  description: string;
  cuisine: string;
  address: string;
  city: string;
  latitude: number;
  longitude: number;
};

export type DeliveryRegisterRequest = {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
  city: string;
  vehicleType: string;
  profileImageUrl?: string;
  latitude: number;
  longitude: number;
};

export type UpdateAccountProfileRequest = {
  fullName: string;
  profileImageUrl?: string;
};

export type CreateOwnerMenuItemRequest = {
  name: string;
  description: string;
  price: number;
  imageUrl?: string;
  vegetarian: boolean;
  spicy: boolean;
  available: boolean;
  availableInAllBranches: boolean;
};

export type UpdateOwnerMenuItemRequest = {
  name: string;
  description: string;
  price: number;
  imageUrl?: string;
  vegetarian: boolean;
  spicy: boolean;
  available: boolean;
  applyToAllBranches: boolean;
};

export type CreateRestaurantBranchRequest = {
  brandName: string;
  branchName: string;
  description: string;
  cuisine: string;
  address: string;
  city: string;
  latitude: number;
  longitude: number;
};

export type UpdateDeliveryCommissionStatusRequest = {
  paymentStatus: "PENDING" | "PAID";
};

export type UpdateDeliverySettingsRequest = {
  deliveryBaseFee: number;
  deliveryFeePerKm: number;
  freeDeliveryUnderKm: number;
  commissionType: "FIXED" | "DELIVERY_FEE_PERCENTAGE";
  fixedCommissionAmount: number;
  commissionPercentage: number;
};

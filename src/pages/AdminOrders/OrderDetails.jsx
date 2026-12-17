
import "./OrderDetails.css";

function OrderDetails({ order, onClose }) {
  if (!order) return null;

  const customerName =
    order.fullName ||
    order.name ||
    order.user?.name ||
    "Customer";

  const email =
    order.email ||
    order.user?.email ||
    "Customer";

  const phone = order.phone || "N/A";

  const address =
    order.address ||
    order.deliveryAddress ||
    "N/A";

  const paymentMethod =
    order.paymentMethod || "";

  const status = order.status || "Pending";

  const orderDate = order.createdAt
    ? new Date(order.createdAt).toLocaleDateString("en-IN")
    : "N/A";

  const products = order.items || order.products || [];

  const totalAmount = Number(
    order.totalAmount ?? order.total ?? 0
  );

  return (
    <div className="order-modal-overlay" onClick={onClose}>
      <div
        className="order-details-modal"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="order-modal-header">
          <div>
            <h2>Order Details</h2>
            <p>
              Order ID: <strong>#{order.id}</strong>
            </p>
          </div>

          <button
            className="order-close-btn"
            onClick={onClose}
            type="button"
          >
            ×
          </button>
        </div>

        {/* Body */}
        <div className="order-modal-body">

          {/* Customer Information */}
          <section className="order-info-section">
            <h3>Customer Information</h3>

            <div className="order-info-grid">
              <div className="order-info-item">
                <span>Customer Name</span>
                <strong>{customerName}</strong>
              </div>

              <div className="order-info-item">
                <span>Email Address</span>
                <strong>{email}</strong>
              </div>

              <div className="order-info-item">
                <span>Phone Number</span>
                <strong>{phone}</strong>
              </div>

              <div className="order-info-item">
                <span>Order Date</span>
                <strong>{orderDate}</strong>
              </div>
            </div>
          </section>

          {/* Delivery Information */}
          <section className="order-info-section">
            <h3>Delivery Information</h3>

            <div className="order-info-grid">
              <div className="order-info-item full-width">
                <span>Delivery Address</span>
                <strong>{address}</strong>
              </div>

              <div className="order-info-item">
                <span>Payment Method</span>
                <strong>{paymentMethod}</strong>
              </div>

              <div className="order-info-item">
                <span>Order Status</span>
                <span
                  className={`details-status ${status.toLowerCase()}`}
                >
                  {status}
                </span>
              </div>
            </div>
          </section>

          {/* Ordered Products */}
          <section className="order-info-section">
            <h3>Ordered Products</h3>

            <div className="ordered-products">
              {products.length > 0 ? (
                products.map((item, index) => {
                  const name =
                    item.name ||
                    item.productName ||
                    item.title ||
                    "Product";

                  const price = Number(item.price || 0);
                  const quantity = Number(item.quantity || 1);

                  return (
                    <div
                      className="ordered-product-item"
                      key={item.id || index}
                    >
                      <div className="ordered-product-image">
                        {item.image ? (
                          <img src={item.image} alt={name} />
                        ) : (
                          <span>📦</span>
                        )}
                      </div>

                      <div className="ordered-product-info">
                        <h4>{name}</h4>

                        <p>
                          Size: {item.size || "N/A"} 
                          <span> | </span>
                          Quantity: {quantity}
                        </p>
                      </div>

                      <div className="ordered-product-price">
                        ₹{(price * quantity).toLocaleString("en-IN")}
                      </div>
                    </div>
                  );
                })
              ) : (
                <p className="no-order-products">
                  No product details available.
                </p>
              )}
            </div>
          </section>

          {/* Total */}
          <div className="order-total-section">
            <span>Total Amount</span>
            <h2>
              ₹{totalAmount.toLocaleString("en-IN")}
            </h2>
          </div>

        </div>

        {/* Footer */}
        <div className="order-modal-footer">
          <button
            type="button"
            className="order-done-btn"
            onClick={onClose}
          >
            Close Details
          </button>
        </div>
      </div>
    </div>
  );
}

export default OrderDetails;

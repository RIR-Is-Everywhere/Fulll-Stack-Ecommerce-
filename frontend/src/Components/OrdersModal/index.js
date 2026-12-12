import { FiPackage, FiX } from "react-icons/fi";
import Button from "../UI/Button";
import { handleImgError, resolveImageSrc } from "../../utils/resolveImage";

const OrdersModal = ({ isOpen, orders, onClose }) => {
  if (!isOpen) {
    return null;
  }

  return (
    <div className="ordersModalOverlay" onClick={onClose}>
      <div className="ordersModalPanel" onClick={(event) => event.stopPropagation()}>
        <div className="ordersModalHeader">
          <div>
            <span className="sectionEyebrow">Orders</span>
            <h3>Your placed orders</h3>
          </div>
          <button type="button" className="authModalCloseBtn" onClick={onClose}>
            <FiX />
          </button>
        </div>

        {orders.length ? (
          <div className="ordersList">
            {orders.map((order) => (
              <article key={order.id} className="orderCard">
                <div className="orderCardTop">
                  <div>
                    <strong>{order.items.length} item{order.items.length === 1 ? "" : "s"}</strong>
                    <span>{order.dateLabel}</span>
                  </div>
                  <div className="orderStatusGroup">
                    <span className="orderStatusBadge">{order.paymentMethod || "Order placed"}</span>
                    <strong>Taka {order.total.toFixed(2)}</strong>
                  </div>
                </div>
                {order.delivery?.address ? (
                  <p className="orderDeliveryLine">
                    {order.delivery.name} · {order.delivery.phone} · {order.delivery.address}, {order.delivery.city}
                  </p>
                ) : null}

                <div className="orderItemsList">
                  {order.items.map((item) => (
                    <div key={`${order.id}-${item.id}`} className="orderItemRow">
                      <img
                        src={resolveImageSrc(item.image)}
                        onError={handleImgError}
                        alt={item.title}
                        className="orderItemImage"
                      />
                      <div className="orderItemContent">
                        <strong>{item.title}</strong>
                        <span>{item.quantity} x {item.price}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="ordersEmptyState">
            <FiPackage />
            <p>No orders yet. Sign in and place an order to see it here.</p>
          </div>
        )}

        <Button className="cartCheckoutBtn" onClick={onClose}>
          Close orders
        </Button>
      </div>
    </div>
  );
};

export default OrdersModal;

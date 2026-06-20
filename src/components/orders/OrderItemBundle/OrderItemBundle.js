import OrderItemBundleMultiple from "./components/OrderItemBundleMultiple";
import OrderItemBundleSingle from "./components/OrderItemBundleSingle";

const OrderItemBundle = (props) => {
  const {bundleData} = props

  return bundleData?.length === 1 ? (
    // Single bundle
    <OrderItemBundleSingle {...props}/>
  ) : (
    // Multiple bundle
    <OrderItemBundleMultiple {...props}/>
  );
};

export default OrderItemBundle;

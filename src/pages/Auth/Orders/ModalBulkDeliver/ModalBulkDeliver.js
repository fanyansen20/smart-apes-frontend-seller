// React
import { yupResolver } from "@hookform/resolvers/yup";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { userAddressSchema } from "../../../../components/orders/ModalStartDelivery/addressValidation";
import { axiosInstance } from "../../../../config/api";
import { filterNumberOnly } from "../../../../helper/filterNumberOnly";
import useNotification from "../../../../hooks/useNotification";

// MUI
import {
  Backdrop,
  Box,
  Fade,
  FormControlLabel,
  Grid,
  MenuItem,
  Modal,
  Radio,
  RadioGroup,
  Select,
  Typography,
} from "@mui/material";

// Components
import PrimaryButton from "../../../../components/buttons/PrimaryButton";
import SecondaryButton from "../../../../components/buttons/SecondaryButton/SecondaryButton";
import BlueCheckBox from "../../../../components/checkbox/BlueCheckBox/BlueCheckBox";
import OrderWarning from "../../../../components/orders/OrderWarning/OrderWarning";
import InputTextField from "../../Settings/components/Form/InputTextField/InputTextField";

// Styles
import classes from "./ModalBulkDeliver.module.scss";

// Constant
import {
  ADDRESS_RADIO_OPTIONS,
  DEFAULT_COUNTRY,
  SHIPMENT_METHOD,
} from "../../../../components/orders/constant/orderItemConstant";

const ModalBulkDeliver = ({
  openModalBulkDeliver,
  handleCloseModalBulkDeliver,
  orders,
  bulkOrderIds,
  getOrders,
  setBulkOrderIds,
}) => {
  const [orderData, setOrderData] = useState([]);
  const [selectedOrders, setSelectedOrders] = useState([]);
  const [addressSelection, setAddressSelection] = useState("default");
  const [_msg, sendNotification] = useNotification();
  const [isLoading, setIsLoading] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
    watch,
    reset,
  } = useForm({
    mode: "all",
    resolver: yupResolver(userAddressSchema),
  });

  const handleCloseModal = () => {
    setSelectedOrders([]);
    handleCloseModalBulkDeliver();
  };

  const getOrderData = () => {
    if (orders.length < 1 || bulkOrderIds.length < 1) return;

    const selectedOrders = orders.filter((order) =>
      bulkOrderIds.includes(order.id)
    );

    const checkIsDropoffAvailable = (suborders) => {
      const isAnyOtherSmallPackage = suborders.find(
        (subOrder) =>
          subOrder.delivery_order?.delivery_type?.delivery_service
            ?.delivery_service_price?.name !== "small"
      );

      if (isAnyOtherSmallPackage) return false;

      return true;
    };

    const transformSelectedOrders = selectedOrders.map((order) => {
      return {
        id: order?.id,
        orderNumber: order?.ref_code,
        deliveryService: order?.delivery_info?.is_using_shop_fleet
          ? "Seller's Fleet"
          : order?.sub_orders[0]?.delivery_order?.delivery_type
              ?.delivery_service?.company_name,
        shipmentMethod: "",
        isDropoffAvailable: checkIsDropoffAvailable(order?.sub_orders),
      };
    });

    setOrderData(transformSelectedOrders);
  };

  const handleSelectShipment = (e, indexOrder) => {
    const indexSelect = SHIPMENT_METHOD.map((item) => item.value).indexOf(
      e.target.value
    );

    let _orderData = [...orderData];
    _orderData[indexOrder].shipmentMethod = indexSelect;

    setOrderData(_orderData);
  };

  const handleAllDropoff = () => {
    let unsupportedDropoff = [];

    const _orderData = orderData?.map((order) => {
      const isSellerFleetOrder = order?.deliveryService === "Seller's Fleet";
      const isNotSelectedOrder = !selectedOrders.includes(order?.id);

      if (isSellerFleetOrder || isNotSelectedOrder) return { ...order };

      if (order?.isDropoffAvailable) {
        return {
          ...order,
          shipmentMethod: 0,
        };
      } else {
        unsupportedDropoff.push(order?.orderNumber);
        return {
          ...order,
          shipmentMethod: 1,
        };
      }
    });

    if (unsupportedDropoff.length > 0) {
      const orderIds = unsupportedDropoff.join(", ");
      sendNotification({
        msg: `Order: ${orderIds} cannot use drop off method`,
        variant: "warning",
      });
    }

    setOrderData(_orderData);
  };

  const handleAllPickup = () => {
    const _orderData = orderData?.map((order) => {
      const isSellerFleetOrder = order?.deliveryService === "Seller's Fleet";
      const isNotSelectedOrder = !selectedOrders.includes(order?.id);

      if (isSellerFleetOrder || isNotSelectedOrder) return { ...order };

      return {
        ...order,
        shipmentMethod: 1,
      };
    });

    setOrderData(_orderData);
  };

  const handleChangeAddressSelection = (e) => {
    setAddressSelection(e.target.value);
  };

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      const selectedIds = orderData.map((item) => item.id);
      setSelectedOrders(selectedIds);
    } else {
      setSelectedOrders([]);
    }
  };

  const handleSelectOrder = (e, orderId) => {
    if (e.target.checked) {
      setSelectedOrders((prevOrders) => [...prevOrders, orderId]);
    } else {
      const _selectedOrders = selectedOrders.filter((id) => id !== orderId);
      setSelectedOrders(_selectedOrders);
    }
  };

  const handleBulkDeliver = async () => {
    try {
      setIsLoading(true);
      let payload;

      if (addressSelection === "custom") {
        await handleSubmit((addressData) => {
          payload = orderData.map((order) => {
            const isPickup = order?.shipmentMethod === 1;
            const isSellerFleet = order?.deliveryService === "Seller's Fleet";

            if (isPickup && !isSellerFleet) {
              return {
                id: order?.id,
                is_pickup: true,
                address_type: "custom",
                address: {
                  contact_person_name: addressData?.contactPerson ?? "",
                  contact_person_phone:
                    DEFAULT_COUNTRY.phonePrefix + addressData?.phoneNumber,
                  country_name: DEFAULT_COUNTRY.code,
                  address_line: addressData?.fullAddress,
                  zip_code: addressData?.zipCode,
                },
              };
            } else {
              return {
                id: order.id,
                is_pickup: order.shipmentMethod ? true : false,
              };
            }
          });
        })();
      } else {
        payload = orderData.map((order) => {
          return {
            id: order.id,
            is_pickup: order.shipmentMethod ? true : false,
            address_type: "default",
          };
        });
      }

      const isFormError = Object.keys(errors).length > 0;
      const isFormIncomplete = Object.values(watch()).includes(undefined);

      if (addressSelection === "custom" && (isFormError || isFormIncomplete)) {
        throw new Error("Please complete address");
      } else {
        await axiosInstance.post(`/shop-orders/bulk/deliver`, {
          orders: payload,
        });

        reset();
        handleCloseModal();
        setBulkOrderIds([]);
        await getOrders();

        sendNotification({
          msg: "Order items updated successfully",
          variant: "success",
        });
      }
    } catch (error) {
      sendNotification({
        msg:
          error?.response?.status === 400
            ? error?.response?.data?.data?.message
            : "Failed to update order status",
        variant: "error",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    getOrderData();
  }, [bulkOrderIds]);

  return (
    <Modal
      aria-labelledby="transition-modal-title"
      aria-describedby="transition-modal-description"
      open={openModalBulkDeliver}
      onClose={handleCloseModal}
      closeAfterTransition
      BackdropComponent={Backdrop}
      BackdropProps={{
        timeout: 500,
      }}
    >
      <Fade className={classes.modal} in={openModalBulkDeliver}>
        <Box>
          <section className={classes.modalHeader}>
            <p className={classes.modalTitle}>Bulk Delivering</p>
            <p className={classes.modalSubtitle}>
              You need to choose the Shipment and Address Option
            </p>
          </section>
          <section className={classes.addressSelection}>
            <OrderWarning
              content={
                <p>
                  This setting will only affect &quot;
                  <strong>Pickup By Courier</strong>&quot; only
                </p>
              }
              length={8}
              type="primary"
            />
            <RadioGroup
              row
              value={addressSelection}
              onChange={handleChangeAddressSelection}
            >
              {ADDRESS_RADIO_OPTIONS.map((item, index) => (
                <FormControlLabel
                  key={index}
                  value={item.query}
                  control={
                    <Radio
                      sx={{
                        "&.Mui-checked": {
                          color: "#7E54F1",
                        },
                      }}
                    />
                  }
                  label={<Typography variant="h5">{item.label}</Typography>}
                />
              ))}
            </RadioGroup>
            <div className={classes.addressForm}>
              {addressSelection === "custom" && (
                <Grid
                  container
                  rowSpacing={1}
                  columnSpacing={2}
                  className={classes.addressForm}
                >
                  <Grid item xs={4}>
                    <p className={classes.label}>*Contact Person</p>
                    <Controller
                      name="contactPerson"
                      control={control}
                      render={({ field: { onChange, value, ref } }) => (
                        <InputTextField
                          value={value || ""}
                          inputRef={ref}
                          handleChange={onChange}
                          fullWidth
                          placeholder="Contact Person"
                          error={Boolean(errors?.contactPerson)}
                          helperText={errors?.contactPerson?.message}
                        />
                      )}
                    />
                  </Grid>
                  <Grid item xs={4}>
                    <p className={classes.label}>*Phone Number</p>
                    <Controller
                      name="phoneNumber"
                      control={control}
                      render={({ field: { onChange, value, ref } }) => (
                        <InputTextField
                          value={value || ""}
                          inputRef={ref}
                          handleChange={(e) => filterNumberOnly(e, onChange)}
                          fullWidth
                          placeholder="Phone Number"
                          startContent="+65"
                          error={Boolean(errors?.phoneNumber)}
                          helperText={errors?.phoneNumber?.message}
                        />
                      )}
                    />
                  </Grid>
                  <Grid item xs={4}>
                    <p className={classes.label}>*ZIP Code</p>
                    <Controller
                      name="zipCode"
                      control={control}
                      render={({ field: { onChange, value, ref } }) => (
                        <InputTextField
                          value={value || ""}
                          id="zipCode"
                          inputRef={ref}
                          handleChange={(e) => filterNumberOnly(e, onChange)}
                          fullWidth
                          placeholder="Insert ZIP Code"
                          error={Boolean(errors?.zipCode)}
                          helperText={errors?.zipCode?.message}
                        />
                      )}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <p className={classes.label}>*Full Address</p>
                    <Controller
                      name="fullAddress"
                      control={control}
                      render={({ field: { onChange, value, ref } }) => (
                        <div className={classes.textArea}>
                          <InputTextField
                            value={value || ""}
                            inputRef={ref}
                            handleChange={onChange}
                            fullWidth
                            multiline
                            maxRows={3}
                            placeholder="Insert your address here"
                            error={Boolean(errors?.fullAddress)}
                            helperText={errors?.fullAddress?.message}
                          />
                        </div>
                      )}
                    />
                  </Grid>
                </Grid>
              )}
            </div>
          </section>
          <section className={classes.modalContent}>
            <h5>Total Order: {orderData.length}</h5>
            <div className={classes.selectAll}>
              <BlueCheckBox
                id="selectAllOrderBulkDeliver"
                checked={selectedOrders?.length === orderData?.length}
                onChange={handleSelectAll}
              />
              <label htmlFor="selectAllOrderBulkDeliver">Select All</label>
              {selectedOrders?.length > 1 && (
                <>
                  <SecondaryButton onClick={handleAllDropoff}>
                    All Drop Off
                  </SecondaryButton>
                  <SecondaryButton onClick={handleAllPickup}>
                    All Courier Pickup
                  </SecondaryButton>
                </>
              )}
            </div>
            <table>
              <thead>
                <tr>
                  <th></th>
                  <th>Order Number</th>
                  <th>Delivery Services</th>
                  <th>Shipment Method</th>
                </tr>
              </thead>
              <tbody>
                {orderData.map((order, indexOrder) => (
                  <tr key={order?.id}>
                    <td>
                      <div className={classes.checkboxOrder}>
                        <BlueCheckBox
                          checked={selectedOrders.includes(order?.id)}
                          onChange={(e) => handleSelectOrder(e, order?.id)}
                        />
                      </div>
                    </td>
                    <td>{order?.orderNumber}</td>
                    <td className={classes.company}>
                      {order?.deliveryService}
                    </td>
                    <td>
                      {order?.deliveryService !== "Seller's Fleet" && (
                        <Select
                          value={order?.shipmentMethod}
                          onChange={(e) => handleSelectShipment(e, indexOrder)}
                          displayEmpty
                          renderValue={() =>
                            order?.shipmentMethod !== "" ? (
                              <p>
                                {SHIPMENT_METHOD[order?.shipmentMethod]?.label}
                              </p>
                            ) : (
                              <p>Select shipment</p>
                            )
                          }
                          size="small"
                          sx={{
                            ".MuiOutlinedInput-notchedOutline": { border: 0 },
                            "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                              border: 0,
                            },
                            boxShadow: "none",
                            fontFamily: "Poppins",
                            fontSize: "0.85rem",
                            fontWeight: "600",
                            color: "#475467",
                          }}
                        >
                          {SHIPMENT_METHOD.map((shipment, index) => (
                            <MenuItem
                              disabled={
                                shipment.value === "DROP_OFF" &&
                                !order.isDropoffAvailable
                              }
                              key={index}
                              value={shipment.value}
                            >
                              <h5>{shipment.label}</h5>
                            </MenuItem>
                          ))}
                        </Select>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
          <section className={classes.btnGroup}>
            <SecondaryButton onClick={handleCloseModal}>Cancel</SecondaryButton>
            <PrimaryButton
              onClick={handleBulkDeliver}
              loading={isLoading}
              variant="contained"
            >
              Start Delivering
            </PrimaryButton>
          </section>
        </Box>
      </Fade>
    </Modal>
  );
};

export default ModalBulkDeliver;

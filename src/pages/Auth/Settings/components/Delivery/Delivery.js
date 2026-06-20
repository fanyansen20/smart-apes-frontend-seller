// React
import { debounce } from "lodash";
import { useSnackbar } from "notistack";
import { useCallback, useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { number, object, string } from "yup";
import { axiosInstance } from "../../../../../config/api";
import { setShopAddress } from "../../../../../store/auth/authSlice";

// MUI
import InfoIcon from "@mui/icons-material/Info";
import {
  Button,
  CircularProgress,
  Grid,
  Switch,
  TextField,
  Tooltip,
  styled,
} from "@mui/material";

// Components
import NoDelivery from "../../../../../assets/images/no-orders.png";
import SelectSearch from "../../../../../components/SelectSearch/SelectSearch";
import BlueCheckBox from "../../../../../components/checkbox/BlueCheckBox/BlueCheckBox";
import DeliveryService from "../DeliveryService/DeliveryService";
import InputTextField from "../Form/InputTextField/InputTextField";

// Styles
import classes from "./Delivery.module.scss";

// Custom switch
const CustomSwitch = styled((props) => (
  <Switch focusVisibleClassName=".Mui-focusVisible" disableRipple {...props} />
))(({ theme }) => ({
  width: 50,
  height: 26,
  padding: 0,
  "& .MuiSwitch-switchBase": {
    padding: 0,
    margin: 2,
    transitionDuration: "300ms",
    "&.Mui-checked": {
      transform: "translateX(24px)",
      color: "#fff",
      "& + .MuiSwitch-track": {
        backgroundColor: "#7e54f1",
        opacity: 1,
        border: 0,
      },
      "&.Mui-disabled + .MuiSwitch-track": {
        opacity: 0.5,
      },
    },
    "&.Mui-focusVisible .MuiSwitch-thumb": {
      color: "#33cf4d",
      border: "6px solid #fff",
    },
  },
  "& .MuiSwitch-thumb": {
    boxSizing: "border-box",
    width: 22,
    height: 22,
  },
  "& .MuiSwitch-track": {
    borderRadius: 26 / 2,
    backgroundColor: theme.palette.mode === "light" ? "#E9E9EA" : "#39393D",
    opacity: 1,
    transition: theme.transitions.create(["background-color"], {
      duration: 500,
    }),
  },
}));

// Constant
const DELIVERY_FEE_TYPE = ["Flat Price", "Custom"];
const initialState = {
  name: "",
  label: "",
};

const Delivery = () => {
  const dispatch = useDispatch();
  const [country, setCountry] = useState(initialState);
  const [countryOptions, setCountryOptions] = useState([]);
  const [province, setProvince] = useState(initialState);
  const [provinceOptions, setProvinceOptions] = useState([]);
  const [city, setCity] = useState(initialState);
  const [cityOptions, setCityOptions] = useState([]);
  const [zip, setZip] = useState(initialState);
  // const [zipOptions, setZipOptions] = useState([]);
  const [fullAddress, setFullAddress] = useState();
  const [delivery, setDelivery] = useState([]);
  const [currency, setCurrency] = useState("$");
  const [isFleetActive, setIsFleetActive] = useState(false);
  const [activeFeeType, setActiveFeeType] = useState(0);
  const [fixedPrice, setFixedPrice] = useState();
  const [fixedPriceData, setFixedPriceData] = useState();
  const [customPrice, setCustomPrice] = useState([]);
  const [isSavingSellerFleet, setIsSavingSellerFleet] = useState(false);
  const [isLoading, setIsLoading] = useState({
    delivery: false,
    country: false,
    province: false,
    city: false,
    district: false,
    zip: false,
  });

  const { enqueueSnackbar, closeSnackbar } = useSnackbar();
  const address = useRef();
  const navigate = useNavigate();

  // Snackbar action
  const action = useCallback(
    (snackbarId) => (
      <>
        <Button
          sx={{ color: "white", textTransform: "none" }}
          size="small"
          onClick={() => {
            closeSnackbar(snackbarId);
          }}
        >
          Dismiss
        </Button>
      </>
    ),
    [closeSnackbar]
  );

  // Yup schema
  let validationSchema = object({
    zip: number().test(
      "zip-length",
      "ZIP Code must be 5-6 digit long",
      function (value) {
        if (value) {
          return value.toString().length >= 5 && value.toString().length <= 6;
        } else {
          return true;
        }
      }
    ),
    fullAddress: string().required("Please insert your address"),
  });

  // Get data onload
  useEffect(() => {
    getDelivery();
    getAddress();
  }, []); //eslint-disable-line

  // Get default address data
  const getAddress = async () => {
    try {
      // Get Address data
      const address = JSON.parse(localStorage?.shopAddress || {});

      // Get address
      const { data } = await axiosInstance.get(
        `/shops/${address.shop_id}/addresses/${address.id}`
      );

      let addressData = {
        ...data,
        zip: data.postal_code ?? "-",
        Country: {
          ...data.Country,
          label: data.Country.name ?? "-",
        },
        State: {
          ...data.State,
          label: data.State.name ?? "-",
        },
        City: {
          ...data?.City,
          label: data?.City?.name ?? "-",
        },
      };

      setCountry(addressData.Country);
      setProvince(addressData.State);
      setCity(addressData.City);
      setZip(addressData.zip);
      setFullAddress(addressData.address_detail);
      if (data?.id) dispatch(setShopAddress(data));

      await getOptionData(addressData.Country.id, addressData.State.id);
    } catch (error) {
      console.error(error);
    }
  };

  // Get list all option
  const getOptionData = async (countryId, stateId) => {
    try {
      // Get country option
      const resCountry = await axiosInstance.get("/locations/countries");
      let countryData = resCountry.data.results.map((item) => {
        return {
          ...item,
          label: item.name,
        };
      });

      // Get state option
      const resState = await axiosInstance.get(
        `/locations/states?country_id=${countryId}`
      );
      let stateData = resState.data.results.map((item) => {
        return {
          ...item,
          label: item.name,
        };
      });

      // Get city option
      const resCity = await axiosInstance.get(
        `/locations/cities?state_id=${stateId}`
      );
      let cityData = resCity.data.results.map((item) => {
        return {
          ...item,
          label: item.name,
        };
      });

      setCountryOptions(countryData);
      setProvinceOptions(stateData);
      setCityOptions(cityData);
    } catch (error) {
      console.error(error);
    }
  };

  // Get list states
  const getStates = async (countryId) => {
    try {
      changeLoading("state", true);

      let params = [];
      if (countryId) params.push(`country_id=${countryId}`);

      let url = "/locations/states";
      if (params.length) {
        url = url + "?" + params.join("&");
      }

      const { data } = await axiosInstance.get(url);
      let newData = data.results.map((item) => {
        return {
          ...item,
          label: item.name,
        };
      });

      setProvince(initialState);
      setCity(initialState);
      setZip(initialState);
      setProvinceOptions(newData);
    } catch (error) {
      console.error(error);
    } finally {
      changeLoading("country", false);
      changeLoading("state", false);
    }
  };

  // Get list city
  const getCity = async (stateId) => {
    try {
      let params = [];
      if (stateId) params.push(`state_id=${stateId}`);

      let url = "/locations/cities";
      if (params.length) {
        url = url + "?" + params.join("&");
      }

      const { data } = await axiosInstance.get(url);
      let newData = data.results.map((item) => {
        return {
          ...item,
          label: item.name,
        };
      });

      setCityOptions(newData);
    } catch (error) {
      console.error(error);
    }
  };

  // Get delivery company and service data
  const getDelivery = async () => {
    try {
      // Get Address data
      const shop = JSON.parse(localStorage?.shopData || {});

      // Get delivery company data
      const deliveryRes = await axiosInstance.get(
        `/shops/${shop.id}/deliveries`
      );

      let deliveries = deliveryRes.data.third_party_deliveries.map((item) => {
        return {
          ...item,
          checked: item.services.find((value) => value.is_enabled === true)
            ? true
            : false,
          services: item.services.map((value) => {
            return {
              ...value,
              checked: !value.is_excluded,
            };
          }),
        };
      });

      setDelivery(deliveries);

      // Set seller's fleet data
      const resFleet = deliveryRes.data.shop_fleet_delivery;
      const feeType = resFleet?.mode === "custom" ? 1 : 0;
      const fixedServices =
        resFleet?.mode === "flat" ? resFleet?.services[0] : "";
      let customServices = [
        { label: "Below 1 Kg", value: "", isActive: false },
        { label: "1.1 Kg - 5.0 Kg", value: "", isActive: false },
        { label: "5.1 Kg - 10.0 Kg", value: "", isActive: false },
        { label: "10.1 Kg - 15.0 Kg", value: "", isActive: false },
        { label: "15.1 Kg - 20.0 Kg", value: "", isActive: false },
        { label: "20.1 Kg - 25.0 Kg", value: "", isActive: false },
        { label: "Above 25 Kg", value: "", isActive: false },
      ];

      // If mode is custom price
      if (resFleet?.mode === "custom") {
        customServices = resFleet?.services?.map((item) => {
          return {
            ...item,
            label: item.name,
            value: item.price,
            isActive: item.is_enabled,
          };
        });
      }

      // Sort custom services
      let sortedCustomServices;
      if (resFleet?.services?.length) {
        sortedCustomServices = customServices.sort(
          (a, b) => a.weight_max_in_gr - b.weight_max_in_gr
        );
      } else {
        sortedCustomServices = customServices;
      }

      // Set state
      setIsFleetActive(resFleet?.is_enabled);
      setActiveFeeType(feeType);
      setFixedPrice(fixedServices.price);
      setFixedPriceData(fixedServices);
      setCurrency(resFleet?.services[0].currency.symbol);
      setCustomPrice(sortedCustomServices);
    } catch (error) {
      enqueueSnackbar("Failed to get delivery services", {
        action,
        variant: "error",
        anchorOrigin: {
          vertical: "top",
          horizontal: "right",
        },
      });
    }
  };

  // Handle change loading state
  const changeLoading = (property, state) => {
    setIsLoading({ ...isLoading, [property]: state });
  };

  // Handle change full address
  const handleChangeFullAddress = useCallback(
    (e) => {
      setFullAddress(e.target.value);
    },
    [fullAddress]
  );

  // Handle search locations
  const handleSearchOptions = async (value, param) => {
    try {
      changeLoading(param, true);
      setTimeout(() => {
        changeLoading(param, false);
      }, 1000);

      // clearTimeout(timeOutId);
    } catch (error) {
      console.error(error);
    } finally {
      // changeLoading(param, false);
    }
  };

  const handleBack = () => {
    navigate("/dashboard");
  };

  // Handle checkbox delivery company
  const handleDeliveryCompany = useCallback(
    (e, companyIdx) => {
      let _company = [...delivery];
      _company[companyIdx].checked = e.target.checked;

      // Change checked services
      _company[companyIdx].services.map(
        (item) => (item.checked = e.target.checked)
      );

      setDelivery(_company);
    },
    [delivery]
  );

  // Handle checkbox delivery services
  const handleDeliveryService = async (
    e,
    companyIdx,
    serviceIdx,
    serviceId,
    excludedServiceId = ""
  ) => {
    try {
      let _delivery = [...delivery];
      _delivery[companyIdx].services[serviceIdx].checked = e.target.checked;

      // Get Address data
      const shop = JSON.parse(localStorage?.shopAddress || {});

      // Handle disable/ enable services
      if (e.target.checked) {
        await axiosInstance.delete(
          `/shops/${shop.shop_id}/excluded-delivery-services/${excludedServiceId}`
        );
      } else {
        await axiosInstance.post(
          `/shops/${shop.shop_id}/excluded-delivery-services`,
          {
            shop_address_id: shop.id,
            delivery_service_id: serviceId,
          }
        );
      }

      // Count checked services
      let checkedService = 0;
      const serviceArray = _delivery[companyIdx].services;
      serviceArray.map((item) => item.checked && checkedService++);

      // Change company checked status
      if (checkedService > 0) {
        _delivery[companyIdx].checked = true;
      } else {
        _delivery[companyIdx].checked = false;
      }

      setDelivery(_delivery);
      getDelivery();
    } catch (error) {
      console.error(error);
    }
  };

  // Set seller's fleet status
  const handleToggleFleet = async (e) => {
    try {
      // Get Address data
      const shop = JSON.parse(localStorage?.shopData || {});

      await axiosInstance.patch(`shops/${shop.id}/fleet`, {
        is_enabled: e.target.checked,
      });

      getDelivery();
    } catch (error) {
      enqueueSnackbar(
        "Couldn't change seller's fleet status. Please try again later",
        {
          action,
          variant: "error",
          anchorOrigin: {
            vertical: "top",
            horizontal: "right",
          },
        }
      );
    }
  };

  // Select delivery fee type
  const handleChangeFeeType = async (e, val) => {
    try {
      // Get Address data
      const shop = JSON.parse(localStorage?.shopData);

      let modeSelected = val === 0 ? "flat" : "custom";

      await axiosInstance.patch(`shops/${shop.id}/fleet`, {
        mode: modeSelected,
      });

      if (e.target.checked) {
        setActiveFeeType(val);
      }

      getDelivery();
    } catch (error) {
      enqueueSnackbar(
        "Failed switch delivery fee type. Please try again later",
        {
          action,
          variant: "error",
          anchorOrigin: {
            vertical: "top",
            horizontal: "right",
          },
        }
      );
    }
  };

  // Handle change custom price
  const handleCustomPrice = useCallback(
    (e, idx) => {
      let _customPrice = [...customPrice];
      _customPrice[idx].value = e.target.value;
      setCustomPrice(_customPrice);
    },
    [customPrice]
  );

  // Handle change active custom price
  const handleActiveCustomPrice = (e, idx) => {
    let _customPrice = [...customPrice];
    _customPrice[idx].isActive = e.target.checked;
    setCustomPrice(_customPrice);
  };

  // Handle save fleet item
  const handleSaveFleet = async (id, is_enabled, price) => {
    try {
      const body = {};
      body.is_enabled = is_enabled;
      if (price) body.price = price;

      const shop = JSON.parse(localStorage?.shopData);
      await axiosInstance.patch(
        `/shops/${shop.id}/fleet/delivery-fees/${id}`,
        body
      );

      await getDelivery();
    } catch (error) {
      console.error(error);
    } finally {
      setIsSavingSellerFleet(false);
    }
  };

  const debouncedSave = useRef(
    debounce(async (id, is_enabled, price) => {
      await handleSaveFleet(id, is_enabled, price);
    }, 500)
  ).current;

  useEffect(() => {
    return () => {
      debouncedSave.cancel();
    };
  }, [debouncedSave]);

  // Handle submit delivery and location data
  const handleSubmit = async () => {
    try {
      // Get Address data
      const address = JSON.parse(localStorage?.shopAddress || {});

      // Validate input
      await validationSchema.validate({ zip, fullAddress }).catch(function (e) {
        throw new Error(e, { cause: "ValidationError" });
      });

      // Payload
      const addressPayload = {
        shop_id: address.shop_id,
        country_id: country.id,
        state_id: province.id,
        city_id: city.id,
        postal_code: zip,
        address_detail: fullAddress,
        is_default: true,
      };

      // Patch address
      await axiosInstance.patch(
        `/shops/${address.shop_id}/addresses/${address.id}`,
        addressPayload
      );

      // Validation if fixed price selected
      if (isFleetActive && activeFeeType === 0 && !fixedPrice) {
        return enqueueSnackbar("Please set the flat price", {
          action,
          variant: "error",
          anchorOrigin: {
            vertical: "top",
            horizontal: "right",
          },
        });
      }

      // Check min 2 custom price if active
      if (isFleetActive && activeFeeType === 1) {
        const active = customPrice.filter(
          (item) => item.isActive && item.value > 0
        );
        if (active.length < 1) {
          return enqueueSnackbar("Please set at least 1 custom price", {
            action,
            variant: "error",
            anchorOrigin: {
              vertical: "top",
              horizontal: "right",
            },
          });
        }
      }

      // If succeed

      await getAddress();

      return enqueueSnackbar(
        "Address and delivery settings successfully saved",
        {
          action,
          variant: "success",
          anchorOrigin: {
            vertical: "top",
            horizontal: "right",
          },
        }
      );
    } catch (error) {
      enqueueSnackbar(
        error.cause === "ValidationError"
          ? error.message
          : "Failed save delivery settings. Please try again later",
        {
          action,
          variant: "error",
          anchorOrigin: {
            vertical: "top",
            horizontal: "right",
          },
        }
      );
    }
  };

  return (
    <div className={classes.container}>
      <div className={classes.card} style={{ borderRadius: "0 0 5px 5px" }}>
        <p className={classes.cardTitle}>Your Store Address</p>
        <p className={classes.cardSubtitle}>
          Make sure your store address is correct
        </p>
        <Grid container spacing={3}>
          <Grid item md={4} xs={12}>
            <div>
              <p className={classes.selectLabel}>Country</p>
              <SelectSearch
                options={countryOptions}
                selected={country}
                setSelected={setCountry}
                handleSearch={(e) => handleSearchOptions(e, "country")}
                placeholder="Select Country"
                isLoading={isLoading.country}
                onChange={(e, val) => getStates(val.id)}
              />
            </div>
            <div>
              <p className={classes.selectLabel}>Province</p>
              <SelectSearch
                options={provinceOptions}
                selected={province}
                setSelected={setProvince}
                handleSearch={(e) => handleSearchOptions(e, "province")}
                placeholder="Select Province"
                isLoading={isLoading.province}
                onChange={(e, val) => getCity(val?.id)}
              />
            </div>
          </Grid>
          <Grid item md={4} xs={12}>
            <div>
              <p className={classes.selectLabel}>City</p>
              <SelectSearch
                options={cityOptions}
                selected={city}
                setSelected={setCity}
                handleSearch={(e) => handleSearchOptions(e, "city")}
                placeholder="Select City"
                isLoading={isLoading.city}
                disabled={!province?.label}
              />
            </div>
            <div>
              <p className={classes.selectLabel}>
                ZIP Code<span>*</span>
              </p>
              <InputTextField
                value={zip}
                handleChange={(e) => setZip(e.target.value)}
                error={false}
                fullWidth
                type="number"
              />
            </div>
          </Grid>
          <Grid item md={4} xs={12}>
            <div>
              <p className={classes.selectLabel}>
                Full Address<span>*</span>
              </p>
              <TextField
                value={fullAddress}
                onChange={(e) => handleChangeFullAddress(e)}
                fullWidth
                size="small"
                multiline
                rows={4}
                inputRef={address}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    "&.Mui-focused fieldset": {
                      borderColor: "#7e54f1",
                      padding: 0,
                    },
                  },
                }}
              />
            </div>
          </Grid>
        </Grid>
      </div>
      <div className={classes.card} style={{ borderRadius: "5px" }}>
        <p className={classes.cardTitle}>Delivery Services</p>
        <p className={classes.cardSubtitle}>
          You can choose more than 1 delivery services for your store
        </p>
        <Grid container spacing={2}>
          {delivery.length ? (
            delivery?.map((item, index) => (
              <Grid key={index} item md={6} xs={12}>
                <DeliveryService
                  idx={index}
                  item={item}
                  handleDeliveryCompany={handleDeliveryCompany}
                  handleDeliveryService={handleDeliveryService}
                />
              </Grid>
            ))
          ) : (
            <Grid item md={12} className={classes.noDelivery}>
              <img src={NoDelivery} alt="no delivery options" />
              <p>Currently no delivery options available</p>
            </Grid>
          )}
        </Grid>
      </div>
      <div className={classes.card} style={{ borderRadius: "5px" }}>
        <p className={classes.cardTitle}>Seller&apos;s Fleet</p>
        <p className={classes.cardSubtitle}>
          Activate your own Seller’s Fleet for your store
        </p>
        <div className={classes.fleetWrapper}>
          <div className={classes.fleetHeading}>
            <div className={classes.leftHeading}>
              <p className={classes.cardTitle}>Seller&apos;s Fleet</p>
              <Tooltip
                title="This Seller Fleet only available for same City/District"
                placement="right"
                arrow
              >
                <InfoIcon />
              </Tooltip>
            </div>
            <div className={classes.rightHeading}>
              <p>{isFleetActive ? "On" : "Off"}</p>
              <CustomSwitch
                checked={isFleetActive}
                onChange={handleToggleFleet}
              />
            </div>
          </div>
          {isFleetActive && (
            <div className={classes.fleetContent}>
              <Grid container spacing={2}>
                <Grid item md={4} xs={12}>
                  <div>
                    <h5>Delivery Fee Type</h5>
                    <h6>Choose the Delivery Fee Type for Sellers Fleet</h6>
                  </div>
                </Grid>
                <Grid item md={7} xs={11}>
                  <div className={classes.feeTypeWrapper}>
                    {DELIVERY_FEE_TYPE.map((item, index) => (
                      <label key={index} className={classes.serviceOptions}>
                        <BlueCheckBox
                          className={classes.serviceCheckbox}
                          checked={index === activeFeeType}
                          onChange={(e) => handleChangeFeeType(e, index)}
                        />
                        <span className={classes.optionName}>{item}</span>
                      </label>
                    ))}
                  </div>
                </Grid>
                <Grid item md={1} xs={1}>
                  {isSavingSellerFleet && (
                    <div className={classes.loaderSellerFleet}>
                      <CircularProgress size="1.5rem" />
                    </div>
                  )}
                </Grid>
                <Grid item md={4} xs={12}>
                  <div>
                    <h5>Delivery Price</h5>
                    <h6>Insert the Delivery Price for your Sellers Fleet</h6>
                  </div>
                </Grid>
                {activeFeeType === 0 ? (
                  <Grid item md={4} xs={12}>
                    <div className={classes.fixedPrice}>
                      <InputTextField
                        value={fixedPrice}
                        handleChange={(e) => {
                          setFixedPrice(e.target.value);
                        }}
                        onBlur={(e) =>
                          handleSaveFleet(
                            fixedPriceData.id,
                            fixedPriceData.is_enabled,
                            e.target.value
                          )
                        }
                        error={false}
                        placeholder="Insert your price here"
                        fullWidth
                        type="number"
                        startContent={currency}
                      />
                      {fixedPrice <= 0 && (
                        <div className={classes.emptyPrice}>
                          <InfoIcon fontSize="small" />
                          <p>Please insert price</p>
                        </div>
                      )}
                    </div>
                  </Grid>
                ) : (
                  <Grid item md={8} xs={12}>
                    {customPrice.map((item, index) => (
                      <div key={index} className={classes.customPrice}>
                        <div>
                          <InputTextField
                            value={item.label}
                            error={false}
                            fullWidth
                            type="text"
                            readOnly={true}
                            disabled={item.isActive ? false : true}
                          />
                        </div>
                        <div>
                          <InputTextField
                            value={item.value}
                            handleChange={(e) => {
                              handleCustomPrice(e, index);
                            }}
                            onBlur={(e) =>
                              handleSaveFleet(
                                item.id,
                                item.is_enabled,
                                e.target.value
                              )
                            }
                            error={false}
                            placeholder="Insert your price here"
                            fullWidth
                            type="number"
                            startContent={currency}
                            readOnly={item.isActive ? false : true}
                            disabled={item.isActive ? false : true}
                          />
                          {item.value <= 0 && item.isActive ? (
                            <div className={classes.emptyPrice}>
                              <InfoIcon fontSize="small" />
                              <p>Please insert price</p>
                            </div>
                          ) : (
                            <p></p>
                          )}
                        </div>
                        <div className={classes.toggleCustom}>
                          <CustomSwitch
                            checked={item.isActive}
                            disabled={isSavingSellerFleet}
                            onChange={(e) => {
                              handleActiveCustomPrice(e, index);
                              setIsSavingSellerFleet(true);
                              debouncedSave(
                                item.id,
                                e.target.checked,
                                item.price
                              );
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </Grid>
                )}
              </Grid>
            </div>
          )}
        </div>
      </div>
      <div className={classes.btnGroup}>
        <Button className={classes.btnOutline} onClick={handleBack}>
          Back
        </Button>
        <Button className={classes.btnSolid} onClick={handleSubmit}>
          Save Changes
        </Button>
      </div>
    </div>
  );
};

export default Delivery;

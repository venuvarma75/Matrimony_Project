import { View, Text } from 'react-native';
import { useLocation } from "react-router-dom";

function PaymentFailed() {
  const { state } = useLocation();

  return (
    <View>
      <h1>❌ Payment Failed</h1>
      <p>{state?.reason || "Something went wrong"}</p>
    </View>
  );
}

export default PaymentFailed;
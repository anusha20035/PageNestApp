import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { StoreProvider, useStore } from './src/store';
import Auth from './src/screens/Auth';
import { Home, Details } from './src/screens/Shop';
import { Cart, Checkout } from './src/screens/Cart';
import { Profile, Orders } from './src/screens/Account';
import Admin from './src/screens/Admin';
import { C } from './src/ui';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();
const icons = { Books: 'book', Cart: 'cart', Profile: 'person' };

function Tabs() {
  const { cart } = useStore();
  return (
    <Tab.Navigator screenOptions={({ route }) => ({
      tabBarActiveTintColor: C.accent,
      tabBarIcon: ({ color, size }) => <Ionicons name={icons[route.name]} color={color} size={size} />,
    })}>
      <Tab.Screen name="Books" component={Home} options={{ title: 'PageNest' }} />
      <Tab.Screen name="Cart" component={Cart} options={{ tabBarBadge: cart.length || undefined }} />
      <Tab.Screen name="Profile" component={Profile} />
    </Tab.Navigator>
  );
}

function Root() {
  const { user } = useStore();
  if (user === undefined) return null;
  if (!user) return <Auth />;
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen name="Main" component={Tabs} options={{ headerShown: false }} />
        <Stack.Screen name="Details" component={Details} />
        <Stack.Screen name="Checkout" component={Checkout} />
        <Stack.Screen name="Orders" component={Orders} options={{ title: 'My orders' }} />
        <Stack.Screen name="Admin" component={Admin} options={{ title: 'Manage books' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return <StoreProvider><Root /></StoreProvider>;
}

import * as React from 'react'
import { NavigationContainer } from '@react-navigation/native'
import { createNativeStackNavigator } from '@react-navigation/native-stack'

import LoginScreen from '../screens/public/login'
import ForgotPassword from '../screens/public/forgotpassword'
import Register from '../screens/public/register'

const Stack = createNativeStackNavigator()

function UnauthenticatedNavigation(){

    return(
        <NavigationContainer>
            <Stack.Navigator>
                <Stack.Screen 
                    name="LoginScreen" 
                    component={LoginScreen} 
                    options={{headerShown: false}}
                />

                <Stack.Screen 
                    name="ForgotPasswordScreen"
                    component={ForgotPassword} 
                    options={{headerShown: false}}
                />

                <Stack.Screen 
                    name="RegisterScreen"
                    component={Register} 
                    options={{headerShown: false}}
                />
            </Stack.Navigator>
        </NavigationContainer>
    )
}

export default UnauthenticatedNavigation
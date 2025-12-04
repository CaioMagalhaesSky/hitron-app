import { Spinner, Text, View } from 'native-base'
import React from 'react'


export default function Loading(props) {

    return (
        props.visible
            ? <View style={{
                position: 'absolute',
                top: 0,
                zIndex: 999,
                backgroundColor: '#000',
                opacity: 0.6,
                width: '100%',
                height: '120%',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center'
            }}>
                <Spinner accessibilityLabel="Loading..." color="white" size="lg" />
                <Text color={'white'} mt="2">Aguarde...</Text>
            </View>
            : <></>
    )
}
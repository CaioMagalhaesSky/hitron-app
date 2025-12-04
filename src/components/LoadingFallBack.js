import { HStack, Spinner, View } from 'native-base'

export default function LoadingFallBack(props) {

    return (
        <View bg="gray.700"
            style={{
                minHeight: '100%',
                display: 'flex',
                justifyContent: 'center',
            }}>
            <HStack space={2} justifyContent="center">
                <Spinner
                   color="white"
                    accessibilityLabel="Loading posts"
                    size="lg"
                />
            </HStack>
        </View>
    )
}
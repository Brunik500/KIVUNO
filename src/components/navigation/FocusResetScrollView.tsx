import { useCallback, useRef } from 'react';
import { ScrollView, type ScrollViewProps } from 'react-native';
import { useFocusEffect } from 'expo-router';

export function FocusResetScrollView(props: ScrollViewProps) {
  const scrollRef = useRef<ScrollView>(null);

  useFocusEffect(useCallback(() => {
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  }, []));

  return <ScrollView {...props} ref={scrollRef} />;
}

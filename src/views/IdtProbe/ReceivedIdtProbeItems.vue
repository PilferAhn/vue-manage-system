<template>
    <div class="container">
        <ListOfIdtProbeItem :page-size="15" status="received" :order-params="orderParams" />
    </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import ListOfIdtProbeItem from './ListOfIdtProbeItem/ListOfIdtProbeItem.vue';
import { ValidItdtProbeItemOrderParams } from './ListOfIdtProbeItem/ListOfIdtProbeItem';

const orderParams = ref<ValidItdtProbeItemOrderParams>({
    orderBy: ['priority', 'received_date'],
    direction: 'asc'
});
</script>

<style scoped>
/* 다른 화면의 전역 .container(width 85~90%) 가 새어 들어와도 꽉 채움 */
.container {
    width: 100%;
    max-width: 100%;
    box-sizing: border-box;
}
</style>
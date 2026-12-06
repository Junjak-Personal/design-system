<script setup lang="ts">
import { computed, ref } from 'vue'
import { CountUp, DataTable, DesignTheme, Marquee, ScrollProgress, type DataColumn, type MatrixPoint } from '../../dist/index.js'
import { BeerHopProfile, WhiskyTastingTimeline, type WhiskyStageNotes, EChart, TastingProfileChart, type TastingExtraAttribute, type TastingScores, type TastingNotes } from '../../dist/charts.js'
import type { EChartsOption } from 'echarts'
import '../../dist/styles.css'
const rows = [{ id: 'c', value: 3 }, { id: 'a', value: 1 }, { id: 'b', value: 2 }]
const columns: DataColumn<(typeof rows)[number]>[] = [{ id: 'value', heading: 'Total', sortable: true, accessor: row => row.value }]
const page = ref(1)
const size = ref(2)
const chartValue = ref(3)
const tasting = ref<TastingScores>({ floral: 3, umami: 4 })
const notes = ref<TastingNotes>({floral:'Rose'})
const attributes = ref<TastingExtraAttribute[]>([])
const sakePoint = ref<MatrixPoint | null>({x:4, y:2})
const beerScores = ref<TastingScores>({bitterness:0})
const whiskyStages = ref<WhiskyStageNotes>({nose:"Citrus"})
const editTasting = ref(false)
const chart = computed<EChartsOption>(() => ({ xAxis: { type: 'category', data: ['A'] }, yAxis: { type:'value' },
  series: [{type:'bar', data:[chartValue.value], label:{show:true}}] }))
function paginate(next: number, perPage: number) { page.value = next; size.value = perPage }
</script>
<template>
  <DesignTheme locale="en">
    <DataTable caption="Totals" :columns="columns" :state="{kind:'ready', rows}" :get-row-key="row => row.id"
      :pagination="{page, pageSize:size, pageSizes:[1,2]}" @page-change="paginate" />
    <EChart label="Totals chart" :option="chart" />
    <button type="button" class="rounded-md border" data-testid="chart-value-change" @click="chartValue = 8">Change value</button>
    <CountUp :value="chartValue" :duration-ms="0" data-testid="data-count-read" />
    <Marquee label="Places" :items="['First','Second']" />
    <ScrollProgress label="Reading position" />
    <button type="button" class="rounded-md border" data-testid="fixture-tasting-edit" @click="editTasting = !editTasting">Edit tasting</button>
    <TastingProfileChart label="Sake sample" beverage="sake" v-model:sake-point="sakePoint" v-model:scores="tasting" v-model:notes="notes" v-model:attributes="attributes" :editable="editTasting" />
    <BeerHopProfile v-model:scores="beerScores" :editable="editTasting" />
    <WhiskyTastingTimeline v-model="whiskyStages" :editable="editTasting" />
  </DesignTheme>
</template>

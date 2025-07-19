function findExtremeStudents(data) {
  const studentsWithTotalTempo = data.map(student => {
    const totalTempo = Object.entries(student)
      .filter(([key]) => key !== "name")
      .reduce((sum, [_, value]) => sum + value, 0);

    return { ...student, totalTempo };
  });

  const [minTotalTempo, maxTotalTempo] = d3.extent(studentsWithTotalTempo.map(d => d.totalTempo));

  const slowestStudent = studentsWithTotalTempo.find(d => d.totalTempo === minTotalTempo);
  const fastestStudent = studentsWithTotalTempo.find(d => d.totalTempo === maxTotalTempo);

  return {
    slowestStudent,
    fastestStudent,
    minTotalTempo,
    maxTotalTempo,
    withTotals: studentsWithTotalTempo
  };
}

function drawLegend(svg, paddingLeft, h, paddingBottom, tooltip, extremeStudents) {
  const legend = svg
    .append('g')
    .attr('id', 'legend')
    .attr('transform', `translate(${paddingLeft}, ${h - paddingBottom + 20})`);

  // legend for quarter notes (1x)
  legend
    .append('rect')
    .attr('x', 0)
    .attr('y', 30)
    .attr('width', 20)
    .attr('height', 20)
    .attr('fill', '#239943')
    .style('opacity', 0.7)
    .style('stroke', 'black')
    .style('stroke-width', 0.5)
    .on('mouseover', function(event, d) {
      tooltip
        .style('opacity', 0.9)
        .html(`Slowest student: ${extremeStudents.slowestStudent.name}, Total Tempo: ${extremeStudents.minTotalTempo}`)
        .style('transition', 'opacity 0.5s')
        .style('left', (event.pageX + 20) + 'px')
        .style('top', (event.pageY - 28) + 'px');
    })
    .on('mouseout', function() {
      tooltip
        .style('opacity', 0);
    });

  legend
    .append('text')
    .attr('x', 30)
    .attr('y', 45)
    .text('[60-120 BPM] Quarter notes (1x)');

  // legend for eighth notes (2x)
  legend
    .append('rect')
    .attr('x', 350)
    .attr('y', 30)
    .attr('width', 20)
    .attr('height', 20)
    .attr('fill', '#239943')
    .style('opacity', 0.7)
    .style('stroke', 'black')
    .style('stroke-width', 0.5);

  legend
    .append('text')
    .attr('x', 380)
    .attr('y', 45)
    .text('[120-240 BPM] Eighth notes (2x)');

  // legend for sixteenth notes (4x)
  legend
    .append('rect')
    .attr('x', 700)
    .attr('y', 30)
    .attr('width', 20)
    .attr('height', 20)
    .attr('fill', '#239943')
    .style('opacity', 0.7)
    .style('stroke', 'black')
    .style('stroke-width', 0.5)
    .on('mouseover', function(event, d) {
      tooltip
        .style('opacity', 0.9)
        .html(`Fastest student: ${extremeStudents.fastestStudent.name}, Total Tempo: ${extremeStudents.maxTotalTempo}`)
        .style('transition', 'opacity 0.5s')
        .style('left', (event.pageX + 20) + 'px')
        .style('top', (event.pageY - 28) + 'px');
    })
    .on('mouseout', function() {
      tooltip
        .style('opacity', 0);
    });

  legend
    .append('text')
    .attr('x', 730)
    .attr('y', 45)
    .text('[240-500 BPM] Sixteenth notes (4x)');
}

function drawAxes(svg, w, h, exerciseTypes, paddingTop, paddingBottom, paddingLeft, paddingRight, domainPadding, minTempo, maxTempo) {
  // Set up scales
  const xScale = d3
    .scaleLinear()
    .domain([minTempo - domainPadding, maxTempo + domainPadding])
    .range([paddingLeft, w - paddingRight]);

  const yScale = d3
    .scaleBand()
    .domain(exerciseTypes)
    .range([h - paddingBottom, paddingTop]);

  const tickValues = d3.range(60, 126, 5);

  const xAxis = d3.axisBottom(xScale)
    .tickValues(tickValues);

  const yAxis = d3.axisLeft(yScale)

  // Append axes to the SVG
  svg
    .append('g')
    .attr('transform', `translate(0, ${h - paddingBottom})`)
    .attr('id', 'x-axis')
    .attr('class', 'axis')
    .call(xAxis);

  svg
    .append('g')
    .attr('transform', `translate(${paddingLeft}, 0)`)
    .attr('id', 'y-axis')
    .attr('class', 'axis')
    .call(yAxis);

  return { xScale, yScale };
}

function createTooltip(data, exerciseTypes) {
  // Create tooltip
  const tooltip = d3
    .select('body')
    .append('div')
    .attr('id', 'tooltip')
    .style('opacity', 0)
    .style('position', 'absolute')
    .style('background', '#fff')
    .style('border', '1px solid #555')
    .style('border-radius', '5px')
    .style('box-shadow', '0 2px 5px rgba(0, 0, 0, 0.2)')
    .style('padding', '10px')
    .style('pointer-events', 'none');

  // Flatten the data to have one entry per exercise type with optionally compressed tempo
  const flattenedData = data.flatMap(d =>
    exerciseTypes.map(type => ({
      name: d.name,
      type: type,
      tempo: d[type],
      compressedTempo: d[type] >= 120 &&
        d[type] < 240 ?
        d[type] / 2 :
        d[type] >= 240 ?
        d[type] / 4 :
        d[type]
    }))
  );

  return { tooltip, flattenedData };
}

function drawCircles(svg, xScale, yScale, tooltip, flattenedData) {
  // Create circles for each data point
  svg
    .selectAll('circle')
    .data(flattenedData)
    .enter()
    .append('circle')
    .attr('class', 'dot')
    .attr('cx', d => xScale(d.compressedTempo))
    .attr('cy', d => yScale(d.type) + yScale.bandwidth() / 2)
    .attr('r', d => 5)
    .attr('fill', '#239943')
    .style('opacity', 0.7)
    .style('stroke', 'black')
    .style('stroke-width', 1)
    .on('mouseover', function(event, d) {
      d3.select(this)
        .transition()
        .duration(200)
        .attr('r', 8);

      // Find all points with the same tempo and type (with the same cx and cy)
      const overlapping = flattenedData.filter(p => 
        p.compressedTempo === d.compressedTempo && p.type === d.type
      );

      // Create tooltip content with name and original tempo
      const tooltipContent = overlapping
        .sort((a, b) => a.tempo - b.tempo)
        .map(p => `<strong>${p.name}:</strong> ${p.tempo} BPM`)
        .join('<br>');

      // Update tooltip
      tooltip
        .style('opacity', 0.9)
        .html(tooltipContent)
        .style('transition', 'opacity 0.5s')
        .style('left', (event.pageX + 20) + 'px')
        .style('top', (event.pageY - 28) + 'px');
    })
    .on('mousemove', function(event) {
      tooltip
        .style('left', (event.pageX + 20) + 'px')
        .style('top', (event.pageY - 28) + 'px');
    })
    .on('mouseout', function() {
      d3
        .select(this)
        .transition()
        .duration(200)
        .attr('r', 5);

      tooltip
        .style('opacity', 0);
    });
}

function drawChart(data) {
  // Define exercise types
  const exerciseTypes = [
    "open string",
    "simple scale",
    "chromatic scale",
    "sequence"
  ];

  // Set up dimensions and padding for the SVG
  const w = 1280;
  const h = 630;
  const paddingLeft = 100;
  const paddingRight = 20;
  const paddingTop = 100;
  const paddingBottom = 120;
  const domainPadding = 5; 

  // Create the SVG element
  const svg = d3
    .select('body')
    .append('svg')
    .attr('width', w)
    .attr('height', h)
    .attr("viewBox", `0 0 ${w} ${h}`)
    .attr("preserveAspectRatio", "xMidYMid meet")
    .attr("class", "responsive-svg");

  // Add title and subtitle
  svg
    .append('text')
    .attr('id', 'title')
    .attr('x', w / 2)
    .attr('y', 40)
    .attr('text-anchor', 'middle')
    .style('font-size', '2em')
    .text('Progress in working with the metronome');

  svg
    .append('text')
    .attr('id', 'subtitle')
    .attr('x', w / 2)
    .attr('y', 70)
    .attr('text-anchor', 'middle')
    .style('font-size', '1.3em')
    .text("3 levels of tempo, 4 different exercises");

  // Calculate min and max tempos across all exercise types
  const allTempos = data.flatMap(d => exerciseTypes.map(type => d[type]));
  const compressedTempos = allTempos.map(
    d => d >= 120 &&
    d < 240 ?
    d / 2 :
    d >= 240 ?
    d / 4 :
    d
  );
  const [minTempo, maxTempo] = d3.extent(compressedTempos);
  const extremeStudents = findExtremeStudents(data);

  const { xScale, yScale } = drawAxes(svg, w, h, exerciseTypes, paddingTop, paddingBottom, paddingLeft, paddingRight, domainPadding, minTempo, maxTempo);

  const { tooltip, flattenedData } = createTooltip(data, exerciseTypes);    

  drawCircles(svg, xScale, yScale, tooltip, flattenedData);

  drawLegend(svg, paddingLeft, h, paddingBottom, tooltip, extremeStudents);
}

document.addEventListener('DOMContentLoaded', function () {
  d3.json('json/metronome.json')
  .then(data => { 
    drawChart(data);
  });
});
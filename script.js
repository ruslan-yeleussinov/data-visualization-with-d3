document.addEventListener('DOMContentLoaded', function () {
  d3.json('json/metronome.json')
  .then(data => { 
    console.log(data);
    // Prepare the data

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
    const paddingBottom = 100;
    const domainPadding = 20; 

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
    const [minTempo, maxTempo] = d3.extent(allTempos);

    // Set up scales
    const xScale = d3
      .scaleLinear()
      .domain([minTempo - domainPadding, maxTempo + domainPadding])
      .range([paddingLeft, w - paddingRight]);

    const yScale = d3
      .scaleBand()
      .domain(exerciseTypes)
      .range([h - paddingBottom, paddingTop]);

    const tickValues = d3.range(60, 500, 60);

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

    const flattenedData = data.flatMap(d =>
      exerciseTypes.map(type => ({
        name: d.name,
        type: type,
        tempo: d[type]
      }))
    );    

    // Create circles for each data point
    svg
      .selectAll('circle')
      .data(flattenedData)
      .enter()
      .append('circle')
      .attr('class', 'dot')
      .attr('cx', d => xScale(d.tempo))
      .attr('cy', d => yScale(d.type) + yScale.bandwidth() / 2)
      .attr('r', d => 5)
      .attr('fill', d =>
        d.tempo < 120 ? '#239943' :
        d.tempo < 240 ? '#2d369c' :
        d.tempo >= 240 ? '#c0392b' :
        'yellow'
      )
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
          p.tempo === d.tempo && p.type === d.type
        );

        // Collect names separated by commas
        const names = overlapping.map(p => p.name).join(', ');

        // Update tooltip
        tooltip
          .style('opacity', 0.9)
          .html(`<strong>${names}</strong><br>${d.type}: ${d.tempo} BPM`)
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

    // Create legend
    const legend = svg
      .append('g')
      .attr('id', 'legend')
      .attr('transform', `translate(${paddingLeft}, ${h - paddingBottom + 20})`);

    // green rectangle for quarter notes (1x)
    legend
      .append('rect')
      .attr('x', 0)
      .attr('y', 30)
      .attr('width', 20)
      .attr('height', 20)
      .attr('fill', '#239943')
      .style('opacity', 0.7)
      .style('stroke', 'black')
      .style('stroke-width', 0.5);

    legend
      .append('text')
      .attr('x', 30)
      .attr('y', 45)
      .text('Quarter notes (1x) [60-120 BPM]');

    // blue rectangle for eighth notes (2x)
    legend
      .append('rect')
      .attr('x', 350)
      .attr('y', 30)
      .attr('width', 20)
      .attr('height', 20)
      .attr('fill', '#2d369c')
      .style('opacity', 0.7)
      .style('stroke', 'black')
      .style('stroke-width', 0.5);

    legend
      .append('text')
      .attr('x', 380)
      .attr('y', 45)
      .text('Eighth notes (2x) [120-240 BPM]');

    // red rectangle for sixteenth notes (4x)
    legend
      .append('rect')
      .attr('x', 700)
      .attr('y', 30)
      .attr('width', 20)
      .attr('height', 20)
      .attr('fill', '#c0392b')
      .style('opacity', 0.7)
      .style('stroke', 'black')
      .style('stroke-width', 0.5);

    legend
      .append('text')
      .attr('x', 730)
      .attr('y', 45)
      .text('Sixteenth notes (4x) [240-500 BPM]');
  });
});
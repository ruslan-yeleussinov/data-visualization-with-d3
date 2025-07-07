import * as d3 from "d3";

const usEducationData = "https://cdn.freecodecamp.org/testable-projects-fcc/data/choropleth_map/for_user_education.json";
const usCountryData = "https://cdn.freecodecamp.org/testable-projects-fcc/data/choropleth_map/counties.json";

document.addEventListener('DOMContentLoaded', function () {
  const w = 960;
  const h = 600;
  const padding = 0;

  Promise.all([
    fetch(usCountryData).then(res => res.json()),
    fetch(usEducationData).then(res => res.json())
  ]).then(([topoData, educationData]) => {
    const counties = topojson.feature(topoData, topoData.objects.counties).features;

    const svg = d3.select("body")
      .append("svg")
      .attr("width", w)
      .attr("height", h);

    const path = d3.geoPath();

    const educationValues = educationData.map(d => d.bachelorsOrHigher);
    const minEdu = d3.min(educationValues);
    const maxEdu = d3.max(educationValues);

    const colorScale = d3.scaleQuantize()
      .domain([minEdu, maxEdu])
      .range(d3.schemeYlOrRd[9]);

    // Draw counties
    svg.selectAll("path")
      .data(counties)
      .enter()
      .append("path")
      .attr("d", path)
      .attr("class", "county")
      .attr("data-fips", d => d.id)
      .attr("data-education", d => {
        const edu = educationData.find(e => e.fips === d.id);
        return edu ? edu.bachelorsOrHigher : 0;
      })
      .attr("fill", d => {
        const edu = educationData.find(e => e.fips === d.id);
        return edu ? colorScale(edu.bachelorsOrHigher) : "#ccc";
      })
      .on("mouseover", function(event, d) {
        const edu = educationData.find(e => e.fips === d.id);
        if (edu) {
          d3.select(this)
            .attr("fill", "orangered");

          const tooltip = d3.select("#tooltip");
          tooltip.transition().duration(200).style("opacity", 0.9);
          tooltip.html(`${edu.area_name}, ${edu.state}: ${edu.bachelorsOrHigher}%`)
            .attr("data-education", edu.bachelorsOrHigher)
            .style("left", (event.pageX + 5) + "px")
            .style("top", (event.pageY - 28) + "px");
        }
      })
      .on("mouseout", function(event, d) {
        const edu = educationData.find(e => e.fips === d.id);
        d3.select(this)
          .attr("fill", edu ? colorScale(edu.bachelorsOrHigher) : "#ccc")
          .attr("stroke", "none");

        d3.select("#tooltip").transition().duration(500).style("opacity", 0);
      });

    // Create tooltip
    d3.select("body")
      .append("div")
      .attr("id", "tooltip")
      .style("opacity", 0)
      .style("position", "absolute")
      .style("background", "rgba(0,0,0,0.8)")
      .style("color", "#fff")
      .style("padding", "8px")
      .style("border-radius", "4px")
      .style("pointer-events", "none");

    // Create legend inside main SVG
    const legendWidth = 300;
    const legendHeight = 10;

    const legendX = d3.scaleLinear()
      .domain([minEdu, maxEdu])
      .range([0, legendWidth]);

    const legendAxis = d3.axisBottom(legendX)
      .tickFormat(d => `${Math.round(d)}%`)
      .ticks(8);

    // Container for the legend
    const legendGroup = svg.append("g")
      .attr("id", "legend")
      .attr("transform", `translate(${w - legendWidth - 100}, ${h - 570})`);

    // Color scale for the legend
    const legendThresholds = colorScale.range().map(color => {
      const d = colorScale.invertExtent(color);
      return {
        color: color,
        x0: d[0],
        x1: d[1]
      };
    });

    legendGroup.selectAll("rect")
      .data(legendThresholds)
      .enter()
      .append("rect")
      .attr("x", d => legendX(d.x0))
      .attr("y", 0)
      .attr("width", d => legendX(d.x1) - legendX(d.x0))
      .attr("height", legendHeight)
      .style("fill", d => d.color);

    // Axis for the legend
    legendGroup.append("g")
      .attr("transform", `translate(0, ${legendHeight})`)
      .call(legendAxis);


  }).catch(error => {
    console.error("Error loading data:", error);
    d3.select("body").append("p").text("Error loading data. Please try again later.");
  });
});